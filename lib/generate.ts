import { drawWords } from "./wordbank";
import { slopFlags } from "./slop";
import type { RouteId } from "./naming";
import { cleanName, norm } from "./util";

export interface Brief {
  /** What the product does and for whom. */
  what: string;
  tone?: string;
  /** Names the user liked: move further in their direction. */
  like?: string[];
  /** Names already shown: do not repeat. */
  avoid?: string[];
}

export interface Candidate {
  name: string;
  route: RouteId | "wordbank";
  story: string;
}

export interface Generation {
  source: "ai" | "wordbank";
  candidates: Candidate[];
  /** How many proposals were dropped as generated-sounding or repeated. */
  dropped: number;
}

export const aiEnabled = () => Boolean(process.env.ANTHROPIC_API_KEY);

/** How many names we go on to check. Each one costs a domain and two store lookups. */
export const KEEP = 12;

/** Drop repeats and anything that reads as generated. Order is preserved. */
export function screen<T extends { name: string }>(candidates: T[], avoid: string[] = []): { kept: T[]; dropped: number } {
  const seen = new Set(avoid.map(norm));
  const kept: T[] = [];
  let dropped = 0;
  for (const c of candidates) {
    const name = cleanName(c.name);
    const key = norm(name);
    if (!key || name.length > 30 || seen.has(key) || slopFlags(name).length) {
      dropped++;
      continue;
    }
    seen.add(key);
    kept.push({ ...c, name });
  }
  return { kept, dropped };
}

/**
 * The first `keep` candidates, without letting one route or one idea take over the list.
 * Order is strength, so anything held back fills gaps at the end.
 */
export function balance<T extends { route: string; angle?: string }>(candidates: T[], keep = KEEP): T[] {
  const perRoute = Math.ceil(keep / 3);
  const perAngle = 2;
  const routes = new Map<string, number>();
  const angles = new Map<string, number>();
  const picked: T[] = [];
  const held: T[] = [];
  for (const c of candidates) {
    const angle = c.angle?.trim().toLowerCase() ?? "";
    const r = routes.get(c.route) ?? 0;
    const g = angle ? (angles.get(angle) ?? 0) : 0;
    if (picked.length >= keep || r >= perRoute || g >= perAngle) {
      held.push(c);
      continue;
    }
    routes.set(c.route, r + 1);
    if (angle) angles.set(angle, g + 1);
    picked.push(c);
  }
  return [...picked, ...held].slice(0, keep);
}

/** The no-key fallback: a draw of real words, not names written for the product. */
export function fromWordBank(brief: Brief): Generation {
  // Half single words, half pairs: single dictionary words are nearly all taken.
  const half = KEEP / 2;
  const words = drawWords(half + half * 2, [], brief.avoid);
  const single = words.slice(0, half).map((w) => ({ name: w.word, story: `From ${w.field}: ${w.meaning}.` }));
  const pairs = Array.from({ length: half }, (_, i) => {
    const [a, b] = [words[half + i * 2], words[half + i * 2 + 1]];
    return { name: `${a.word} ${b.word}`, story: `${a.word}: ${a.meaning}. ${b.word}: ${b.meaning}.` };
  });
  return {
    source: "wordbank",
    candidates: [...pairs, ...single].map((c) => ({ ...c, route: "wordbank" })),
    dropped: 0,
  };
}
