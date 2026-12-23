import { createMcpHandler } from "mcp-handler";
import { z } from "zod";
import { checkAll } from "@/lib/check";
import { checkDomains, cleanTlds, DEFAULT_TLDS } from "@/lib/domains";
import { suggestDomains } from "@/lib/suggest";
import { checkAppStore, checkPlayStore } from "@/lib/stores";
import { checkWeb } from "@/lib/web";
import { trademarkLinks, NICE_CLASSES } from "@/lib/trademarks";
import { cleanName } from "@/lib/util";
import { checkGithub } from "@/lib/github";
import { checkMany, MAX_BATCH } from "@/lib/batch";
import { methodText } from "@/lib/naming";
import { slopFlags } from "@/lib/slop";
import { drawWords, FIELDS } from "@/lib/wordbank";

export const maxDuration = 60;

// Compact on purpose: every character of a tool result lands in the agent's context.
const json = (data: unknown) => ({ content: [{ type: "text" as const, text: JSON.stringify(data) }] });
const nameSchema = z.string().min(1).max(40).describe("Brand / product name to check");
const tldsSchema = z.array(z.string()).optional().describe(`TLDs to check, default ${DEFAULT_TLDS.join(", ")}`);
const countrySchema = z.string().regex(/^[a-zA-Z]{2}$/).optional().describe("Store country code, default de");

const lookup = { readOnlyHint: true, openWorldHint: true };

const INSTRUCTIONS = `Namevet invents and screens product names.
- Asked to name something: call start_naming first, then invent, then pass 15-25 candidates to check_names in one call. If most are taken, change direction instead of adding suffixes.
- Asked to check names: check_names for a list, check_name for one.
- Finish with trademark_links for the best two or three. Scores cover domains and app stores only, not trademarks.`;

const handler = createMcpHandler(
  (server) => {
    server.registerPrompt(
      "name_product",
      {
        title: "Name a product",
        description: "Invent names to the standard of well-known brands, then screen them.",
        argsSchema: z.object({
          what: z.string().describe("What the product does and for whom"),
          tone: z.string().optional().describe("e.g. dry, warm, rebellious"),
        }),
      },
      ({ what, tone }) => ({
        messages: [
          {
            role: "user" as const,
            content: {
              type: "text" as const,
              text: `Name this product: ${what}${tone ? `\nTone: ${tone}` : ""}

${methodText()}

Think of far more names than you show. Screen your best 15-25 with the check_names tool, then give me a shortlist of 3-5, each with a one-sentence story and what is free. Finish with trademark_links for the top two.`,
            },
          },
        ],
      }),
    );

    server.registerTool(
      "start_naming",
      {
        title: "Start a naming round",
        description:
          "Call before inventing names. Returns how strong brand names are built, what reads as AI-generated, and a random draw of real words from unrelated trades to break out of habitual choices. Call again for a different draw.",
        inputSchema: z.object({
          fields: z
            .array(z.enum(FIELDS as [string, ...string[]]))
            .optional()
            .describe("Limit the word draw to these fields"),
          words: z.number().int().min(4).max(40).optional().describe("How many words to draw, default 16"),
        }),
        // Not idempotent: each call draws different words.
        annotations: { readOnlyHint: true, openWorldHint: false },
      },
      async ({ fields, words }) => ({
        content: [
          {
            type: "text" as const,
            text: `${methodText()}

Word draw (raw material: use one, translate it, combine it, or just follow the association):
${drawWords(words ?? 16, fields).map((w) => `- ${w.word} (${w.field}): ${w.meaning}`).join("\n")}

Next: invent, keep your best 15-25, and screen them with check_names.`,
          },
        ],
      }),
    );

    server.registerTool(
      "check_names",
      {
        title: "Check a list of names",
        description: `Screen a shortlist (up to ${MAX_BATCH} names) in one call: domains, Apple App Store and Google Play for each. Returns a ranking, best first, with a 0-100 score, free / taken / unknown domains, store verdicts, notes, and "reads" when a name sounds machine-generated. details=true adds the raw results. Run trademark_links on the winners afterwards.`,
        inputSchema: z.object({
          names: z.array(nameSchema).min(1).max(MAX_BATCH).describe("Candidate names"),
          tlds: tldsSchema,
          country: countrySchema,
          details: z.boolean().optional().describe("Include the full per-name results"),
          github: z.boolean().optional().describe("Also check GitHub handle and repo names (not part of the score). More than ~8 names needs GITHUB_TOKEN on the server."),
        }),
        annotations: lookup,
      },
      async ({ names, tlds, country, details, github }) => {
        const result = await checkMany(names, { tlds: cleanTlds(tlds), country, details, github });
        const ranking = result.ranking.map((r) => {
          const reads = slopFlags(r.name);
          return reads.length ? { ...r, reads } : r;
        });
        return json({ ...result, ranking });
      },
    );

    server.registerTool(
      "check_name",
      {
        title: "Check one name everywhere",
        description:
          "All checks for one candidate: domains, Apple App Store, Google Play, exact-phrase web search and trademark register links (DPMA, EUIPO, TMview, WIPO). For several names use check_names.",
        inputSchema: z.object({
          name: nameSchema,
          tlds: tldsSchema,
          country: countrySchema,
          github: z.boolean().optional().describe("Also check GitHub handle and repo names"),
        }),
        annotations: lookup,
      },
      async ({ name, tlds, country, github }) => json(await checkAll(cleanName(name), cleanTlds(tlds), country ?? "de", { github })),
    );

    server.registerTool(
      "check_domains",
      {
        title: "Check domain availability",
        description:
          "Checks <name>.<tld> via RDAP with a DNS fallback. status is available | taken | unknown; unknown means the lookup failed, not that the domain is taken. method=dns is a heuristic.",
        inputSchema: z.object({ name: nameSchema, tlds: tldsSchema }),
        annotations: lookup,
      },
      async ({ name, tlds }) => json(await checkDomains(name, cleanTlds(tlds))),
    );

    server.registerTool(
      "suggest_domains",
      {
        title: "Find another address for a name",
        description:
          "For a name you want to keep: other TLDs plus join<name>, with<name>, hey<name> and <name>app.com, returning those that look free. This finds domains, it does not invent names.",
        inputSchema: z.object({ name: nameSchema, limit: z.number().int().min(1).max(30).optional() }),
        annotations: lookup,
      },
      async ({ name, limit }) => json(await suggestDomains(cleanName(name), limit ?? 12)),
    );

    server.registerTool(
      "check_app_stores",
      {
        title: "Check App Store and Google Play",
        description: "Listings with the same or a similar name. verdict: exact | similar | none | error.",
        inputSchema: z.object({ name: nameSchema, country: countrySchema }),
        annotations: lookup,
      },
      async ({ name, country }) => json(await Promise.all([checkAppStore(name, country ?? "de"), checkPlayStore(name, country ?? "de")])),
    );

    server.registerTool(
      "check_github",
      {
        title: "Check GitHub",
        description:
          "Is the user/org handle free, and do repositories with the same name exist (with stars)? verdict: exact (an exact-name repo with 100+ stars) | similar (an exact-name repo exists) | none. For developer tools and open source.",
        inputSchema: z.object({ name: nameSchema }),
        annotations: lookup,
      },
      async ({ name }) => json(await checkGithub(cleanName(name))),
    );

    server.registerTool(
      "check_web",
      {
        title: "Exact-phrase web search",
        description:
          "Searches the web for the quoted name. Results and total count only when the server has a Google or Brave search key, otherwise search links.",
        inputSchema: z.object({ name: nameSchema }),
        annotations: lookup,
      },
      async ({ name }) => json(await checkWeb(cleanName(name))),
    );

    server.registerTool(
      "trademark_links",
      {
        title: "Trademark register search links",
        description: `Links to DPMA, EUIPO, TMview and WIPO for the name. These registers have no free API, so a person or a browsing agent has to read them. Nice classes: ${NICE_CLASSES.map((c) => c.n).join(", ")}.`,
        inputSchema: z.object({ name: nameSchema }),
        annotations: { readOnlyHint: true, openWorldHint: false },
      },
      async ({ name }) => json({ classes: NICE_CLASSES, links: trademarkLinks(cleanName(name)) }),
    );
  },
  { serverInfo: { name: "namevet", version: "0.2.0" }, instructions: INSTRUCTIONS },
);

// Optional shared secret: set MCP_AUTH_TOKEN to require "Authorization: Bearer <token>".
function guarded(req: Request) {
  const token = process.env.MCP_AUTH_TOKEN;
  if (token && req.headers.get("authorization") !== `Bearer ${token}`) {
    return new Response("Unauthorized", { status: 401 });
  }
  return handler(req);
}

export { guarded as GET, guarded as POST, guarded as DELETE };
