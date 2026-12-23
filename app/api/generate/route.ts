import { NextRequest } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { checkAll } from "@/lib/check";
import { aiEnabled, fromWordBank, type Brief } from "@/lib/generate";
import { allow } from "@/lib/ratelimit";
import { SCREEN_TLDS } from "@/lib/domains";
import { studio } from "@/lib/studio";
import { pmap } from "@/lib/util";

export const maxDuration = 300;

const fail = (error: string, status: number) => Response.json({ error }, { status });
const list = (v: unknown, max: number) =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === "string").slice(-max).map((x) => x.slice(0, 40)) : [];

/** Whether the generator has a model behind it, so the page can say so before you type. */
export function GET() {
  return Response.json({ ai: aiEnabled() });
}

/** Streams NDJSON: the studio's progress, the names, then one line per finished availability check. */
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const what = typeof body?.what === "string" ? body.what.trim().slice(0, 600) : "";
  if (what.length < 8) return fail("Describe the product in a sentence first.", 400);

  const brief: Brief = {
    what,
    tone: typeof body.tone === "string" ? body.tone.slice(0, 80) : undefined,
    like: list(body.like, 8),
    avoid: list(body.avoid, 120),
  };

  if (aiEnabled()) {
    // One run is several model calls, so the default is tight.
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
    const max = Number(process.env.GENERATE_LIMIT) || 5;
    if (!allow(ip, max, 10 * 60_000)) return fail("Too many generations. Try again in a few minutes.", 429);
  }

  const check = (name: string) => checkAll(name, SCREEN_TLDS, "de", { web: false });
  const gone = new AbortController();
  const signal = AbortSignal.any([req.signal, gone.signal]);
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: unknown) => {
        if (!signal.aborted) controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
      };
      try {
        if (aiEnabled()) {
          for await (const event of studio(brief, check, signal)) {
            // Stop spending as soon as nobody is listening.
            if (signal.aborted) break;
            send(event);
          }
        } else {
          const draw = fromWordBank(brief);
          send({ type: "candidates", ...draw });
          await pmap(draw.candidates, 3, async (c) => {
            if (!signal.aborted) send({ type: "checked", name: c.name, data: await check(c.name) });
          });
        }
        send({ type: "done" });
      } catch (err) {
        console.error("generate failed", err);
        send({ type: "error", message: publicMessage(err) });
      }
      if (!gone.signal.aborted) controller.close();
    },
    cancel() {
      gone.abort();
    },
  });

  return new Response(stream, {
    headers: { "content-type": "application/x-ndjson; charset=utf-8", "cache-control": "no-store" },
  });
}

function publicMessage(err: unknown): string {
  if (err instanceof Anthropic.AuthenticationError) return "The server's ANTHROPIC_API_KEY was rejected.";
  if (err instanceof Anthropic.RateLimitError) return "The model is rate limited right now. Try again shortly.";
  if (err instanceof Anthropic.APIError) return "The model request failed. Try again.";
  return err instanceof Error ? err.message : "Generation failed.";
}
