"use client";

import { useEffect, useState } from "react";
import Snippet from "@/components/Snippet";
import Tabs from "@/components/Tabs";

const TOOLS: [string, string][] = [
  ["start_naming", "How strong names are built, plus a fresh draw of words to think with"],
  ["check_names", "Screen up to 25 names at once and get a ranking"],
  ["check_name", "Every check for one name"],
  ["check_domains", "Domain availability per TLD"],
  ["suggest_domains", "Another address for a name you want to keep"],
  ["check_app_stores", "App Store and Google Play"],
  ["check_github", "GitHub handle and repository collisions"],
  ["check_web", "Exact-phrase web search"],
  ["trademark_links", "DPMA, EUIPO, TMview and WIPO searches"],
];

interface Client {
  id: string;
  label: string;
  /** Where the snippet goes. */
  where?: string;
  steps?: string[];
  code?: (url: string, auth: boolean) => string;
  note?: string;
}

const TOKEN = "YOUR_TOKEN";

const CLIENTS: Client[] = [
  {
    id: "claude-code",
    label: "Claude Code",
    where: "Terminal",
    code: (u, a) =>
      `claude mcp add --transport http namevet ${u}${a ? ` \\\n  --header "Authorization: Bearer ${TOKEN}"` : ""}`,
    note: "Add --scope user to make it available in every project, or put the same URL in a .mcp.json in your project root.",
  },
  {
    id: "claude-desktop",
    label: "Claude Desktop",
    where: "claude_desktop_config.json (Settings > Developer > Edit Config), then restart",
    code: (u, a) =>
      JSON.stringify(
        {
          mcpServers: {
            "namevet": {
              command: "npx",
              args: ["-y", "mcp-remote", u, ...(a ? ["--header", "Authorization:${AUTH_HEADER}"] : [])],
              ...(a ? { env: { AUTH_HEADER: `Bearer ${TOKEN}` } } : {}),
            },
          },
        },
        null,
        2,
      ),
    note: "Needs Node.js. With a public https URL you can instead use Settings > Connectors > Add custom connector.",
  },
  {
    id: "claude-web",
    label: "claude.ai",
    steps: [
      "Deploy the app so it has a public https URL (localhost is not reachable from claude.ai).",
      "Open Settings > Connectors > Add custom connector.",
      "Name it Namevet and paste the URL below.",
      "Leave MCP_AUTH_TOKEN unset: custom connectors cannot send a static bearer token.",
    ],
    code: (u) => u,
  },
  {
    id: "codex",
    label: "Codex",
    where: "Terminal, or ~/.codex/config.toml",
    code: (u, a) =>
      a
        ? `export NAME_CHECK_TOKEN=${TOKEN}\ncodex mcp add namevet --url ${u} --bearer-token-env-var NAME_CHECK_TOKEN\n\n# or in ~/.codex/config.toml\n[mcp_servers.namevet]\nurl = "${u}"\nbearer_token_env_var = "NAME_CHECK_TOKEN"`
        : `codex mcp add namevet --url ${u}\n\n# or in ~/.codex/config.toml\n[mcp_servers.namevet]\nurl = "${u}"`,
  },
  {
    id: "gemini",
    label: "Gemini CLI",
    where: "Terminal",
    code: (u, a) =>
      `gemini mcp add --transport http namevet ${u}${a ? ` \\\n  --header "Authorization: Bearer ${TOKEN}"` : ""}`,
    note: "Writes to .gemini/settings.json in the current project. Add --scope user for all projects.",
  },
  {
    id: "cursor",
    label: "Cursor",
    where: ".cursor/mcp.json (or ~/.cursor/mcp.json)",
    code: (u, a) =>
      JSON.stringify(
        { mcpServers: { "namevet": { url: u, ...(a ? { headers: { Authorization: `Bearer ${TOKEN}` } } : {}) } } },
        null,
        2,
      ),
  },
  {
    id: "vscode",
    label: "VS Code",
    where: ".vscode/mcp.json, used by Copilot agent mode",
    code: (u, a) =>
      JSON.stringify(
        {
          servers: {
            "namevet": { type: "http", url: u, ...(a ? { headers: { Authorization: `Bearer ${TOKEN}` } } : {}) },
          },
        },
        null,
        2,
      ),
  },
  {
    id: "other",
    label: "Any other",
    where: "Any client that supports MCP over Streamable HTTP",
    code: (u) => u,
    note: "Clients that only speak stdio can bridge with: npx -y mcp-remote <url>",
  },
];

const PROMPT = "Name my product with namevet: a habit tracker that forgives missed days. Screen your best candidates and show me the top five.";

export default function McpSection() {
  const [origin, setOrigin] = useState("https://your-domain.com");
  const [active, setActive] = useState(CLIENTS[0].id);
  const [auth, setAuth] = useState(false);
  useEffect(() => setOrigin(window.location.origin), []);

  const url = `${origin}/mcp`;
  const client = CLIENTS.find((c) => c.id === active)!;
  const code = client.code?.(url, auth);

  return (
    <>
      <section className="block" aria-labelledby="mcp">
        <h2 id="mcp">Connect over MCP</h2>
        <p>
          Streamable HTTP at <code>{url}</code>
        </p>

        <Tabs id="client" label="Agent" items={CLIENTS} active={active} onChange={setActive} />

        <div className="panel" role="tabpanel" id="client-panel" aria-labelledby={`client-${active}`}>
          {client.where && <p className="hint">{client.where}</p>}
          {client.steps && (
            <ol className="steps">
              {client.steps.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
          )}
          {code && <Snippet code={code} label="snippet" />}
          {client.note && <p className="hint">{client.note}</p>}
          {client.id !== "claude-web" && (
            <label className="check">
              <input type="checkbox" checked={auth} onChange={(e) => setAuth(e.target.checked)} />
              My server sets <code>MCP_AUTH_TOKEN</code>
            </label>
          )}
        </div>

        <h3>Then ask</h3>
        <Snippet code={PROMPT} label="prompt" wrap />
      </section>

      <section className="block" aria-labelledby="tools">
        <h2 id="tools">Tools</h2>
        <dl className="toollist">
          {TOOLS.map(([n, d]) => (
            <div key={n}>
              <dt>
                <code>{n}</code>
              </dt>
              <dd>{d}</dd>
            </div>
          ))}
        </dl>
        <p className="hint">
          Clients with prompt support also get <code>name_product</code>.
        </p>
      </section>
    </>
  );
}
