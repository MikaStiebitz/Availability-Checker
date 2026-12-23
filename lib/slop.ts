import { norm } from "./util";

/** Words that have been used as names so often that they no longer identify anyone. */
const STOCK = [
  "nova", "lumen", "luma", "zenith", "apex", "nexus", "vertex", "quantum", "fusion", "synergy",
  "pulse", "flux", "aura", "orbit", "echo", "atlas", "sage", "prism", "spark", "bloom", "forge",
  "beacon", "catalyst", "elevate", "vivid", "zen", "hive", "nest", "peak",
];

/** The ones distinctive enough to spot inside a glued compound without hitting real words. */
const GLUED = ["nova", "lumen", "zenith", "nexus", "vertex", "quantum", "synergy", "flux"];

/** Real words that would otherwise trip the ending checks. */
const REAL_WORDS = new Set([
  "mostly", "early", "italy", "reply", "supply", "family", "rally", "tally", "belly", "bully", "holly", "lily",
  "assembly", "anomaly", "monopoly", "bonsai", "samurai", "shanghai", "mumbai", "thai",
  "radio", "studio", "audio", "patio", "folio", "ratio", "trio", "scenario", "adagio",
]);

/**
 * Why a name reads as machine-made, or an empty list. A heuristic for names we are about
 * to propose; it is advice, never a verdict on a name someone already chose.
 */
export function slopFlags(name: string): string[] {
  const n = norm(name);
  if (!n) return [];
  const words = name
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .split(/[^\p{L}\p{N}]+/u)
    .map(norm)
    .filter(Boolean);
  const flags: string[] = [];

  const stock =
    STOCK.find((s) => words.includes(s)) ??
    GLUED.find((s) => n.length >= s.length + 3 && (n.startsWith(s) || n.endsWith(s)));
  if (stock) flags.push(`stock name word "${stock}"`);

  if (!REAL_WORDS.has(n)) {
    if (n.length >= 6 && /(ify|ly)$/.test(n)) flags.push("-ly / -ify ending");
    else if (n.length >= 5 && /[^aeiou](io|ai)$/.test(n)) flags.push("-io / -ai ending");
    else if (n.length >= 7 && /(hub|labs|ware)$/.test(n)) flags.push("startup suffix");

    if (n.length >= 5 && /(ora|ova|ara|ia|iq|yx|exa|ivo|vio)$/.test(n) && /^[^aeiou]*[zvxlnk]/.test(n)) {
      flags.push("Latin-ish mashup");
    }
  }

  if (words.length > 1 && /^(get|try|use|my)$/.test(words[0])) flags.push(`"${words[0]}" prefix`);
  return flags;
}
