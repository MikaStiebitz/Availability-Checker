/**
 * Real words from trades that have nothing to do with software. Two jobs:
 *  - raw material that pulls an agent away from its usual naming habits,
 *  - the no-API-key fallback of the generator.
 * Nothing here is claimed to be available; everything still gets checked.
 */
export interface Word {
  word: string;
  meaning: string;
}

export const WORD_BANK: Record<string, Word[]> = {
  sailing: [
    { word: "Halyard", meaning: "rope that raises a sail" },
    { word: "Bowline", meaning: "knot that never slips" },
    { word: "Fathom", meaning: "depth unit; to understand" },
    { word: "Gybe", meaning: "turn with the wind behind" },
    { word: "Cleat", meaning: "fitting that holds a line fast" },
    { word: "Leeward", meaning: "the sheltered side" },
    { word: "Sextant", meaning: "finds your position from the sky" },
    { word: "Kedge", meaning: "small anchor to pull yourself free" },
  ],
  kitchen: [
    { word: "Mise", meaning: "everything in place before cooking" },
    { word: "Proof", meaning: "dough rising; evidence" },
    { word: "Tamis", meaning: "fine drum sieve" },
    { word: "Ramekin", meaning: "single-portion dish" },
    { word: "Brine", meaning: "soak that improves what goes in" },
    { word: "Crumb", meaning: "the inside texture of bread" },
    { word: "Levain", meaning: "living starter" },
    { word: "Decant", meaning: "pour off the good part" },
  ],
  printing: [
    { word: "Kern", meaning: "adjust space between letters" },
    { word: "Quoin", meaning: "wedge that locks type in place" },
    { word: "Folio", meaning: "a numbered leaf" },
    { word: "Imprint", meaning: "publisher's mark" },
    { word: "Gutter", meaning: "inner margin of a spread" },
    { word: "Galley", meaning: "first proof of a text" },
    { word: "Colophon", meaning: "note on how a book was made" },
    { word: "Matrix", meaning: "mould a letter is cast from" },
  ],
  weather: [
    { word: "Squall", meaning: "short violent wind" },
    { word: "Rime", meaning: "frost from freezing fog" },
    { word: "Thaw", meaning: "when things move again" },
    { word: "Drizzle", meaning: "rain that takes its time" },
    { word: "Mistral", meaning: "cold wind of Provence" },
    { word: "Petrichor", meaning: "smell of first rain" },
    { word: "Halo", meaning: "ring around the sun" },
    { word: "Föhn", meaning: "warm falling wind" },
  ],
  landscape: [
    { word: "Drumlin", meaning: "egg-shaped glacial hill" },
    { word: "Esker", meaning: "winding ridge left by ice" },
    { word: "Tarn", meaning: "small mountain lake" },
    { word: "Scree", meaning: "loose stones on a slope" },
    { word: "Ford", meaning: "where you can cross" },
    { word: "Copse", meaning: "small stand of trees" },
    { word: "Moraine", meaning: "what a glacier leaves behind" },
    { word: "Shoal", meaning: "shallows; a school of fish" },
  ],
  workshop: [
    { word: "Gimlet", meaning: "small hand drill; a sharp eye" },
    { word: "Mallet", meaning: "soft-faced hammer" },
    { word: "Dowel", meaning: "hidden peg that joins" },
    { word: "Burnish", meaning: "polish by rubbing" },
    { word: "Mortise", meaning: "socket a joint sits in" },
    { word: "Shim", meaning: "thin piece that makes it fit" },
    { word: "Plumb", meaning: "truly vertical" },
    { word: "Awl", meaning: "marks where to begin" },
  ],
  textiles: [
    { word: "Selvage", meaning: "edge that will not fray" },
    { word: "Bobbin", meaning: "holds the thread" },
    { word: "Twill", meaning: "diagonal weave" },
    { word: "Darn", meaning: "mend a hole" },
    { word: "Loom", meaning: "frame that weaves" },
    { word: "Heddle", meaning: "lifts the right threads" },
    { word: "Skein", meaning: "loosely wound yarn" },
    { word: "Gusset", meaning: "insert that gives room" },
  ],
  music: [
    { word: "Segue", meaning: "move on without a pause" },
    { word: "Rubato", meaning: "flexible timing" },
    { word: "Coda", meaning: "the closing part" },
    { word: "Downbeat", meaning: "where everyone starts together" },
    { word: "Busk", meaning: "play on the street" },
    { word: "Refrain", meaning: "the part that returns" },
    { word: "Drone", meaning: "the note held underneath" },
    { word: "Cadenza", meaning: "the soloist's free moment" },
  ],
  garden: [
    { word: "Trellis", meaning: "frame that guides growth" },
    { word: "Graft", meaning: "join two so they grow as one" },
    { word: "Mulch", meaning: "cover that protects the soil" },
    { word: "Dibber", meaning: "makes the hole for a seed" },
    { word: "Cloche", meaning: "glass cover for seedlings" },
    { word: "Tendril", meaning: "what reaches for support" },
    { word: "Fallow", meaning: "resting on purpose" },
    { word: "Espalier", meaning: "tree trained flat to a wall" },
  ],
  animals: [
    { word: "Magpie", meaning: "collects bright things" },
    { word: "Heron", meaning: "waits, then strikes" },
    { word: "Marten", meaning: "quick woodland hunter" },
    { word: "Wren", meaning: "tiny bird, huge voice" },
    { word: "Plover", meaning: "shore bird with a decoy trick" },
    { word: "Newt", meaning: "regrows what it loses" },
    { word: "Ibex", meaning: "climbs what others can't" },
    { word: "Shrike", meaning: "keeps a larder for later" },
  ],
};

export const FIELDS = Object.keys(WORD_BANK);

export interface Ingredient extends Word {
  field: string;
}

/** A random draw, spread evenly over the requested fields (default: all). */
export function drawWords(count: number, fields: string[] = [], exclude: string[] = []): Ingredient[] {
  const wanted = fields.filter((f) => f in WORD_BANK);
  const skip = new Set(exclude.map((e) => e.toLowerCase()));
  const piles = (wanted.length ? wanted : FIELDS).map((field) =>
    shuffle(WORD_BANK[field].filter((w) => !skip.has(w.word.toLowerCase())).map((w) => ({ ...w, field }))),
  );
  const out: Ingredient[] = [];
  const order = shuffle(piles);
  while (out.length < count && order.some((p) => p.length)) {
    for (const pile of order) {
      const w = pile.pop();
      if (w && out.length < count) out.push(w);
    }
  }
  return out;
}

function shuffle<T>(items: T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
