/**
 * The naming method, in one place. The web generator (lib/generate.ts), the MCP prompt and
 * the `start_naming` tool all read from here; skills/creative-naming/SKILL.md tells the same
 * story in long form for agents that only read files.
 */

export const ROUTES = [
  {
    id: "borrowed",
    label: "Borrowed word",
    how: "An everyday, concrete word moved somewhere it has never been, with one quality that fits.",
    proof: "Apple, Slack, Notion, Stripe, Ramp, Linear",
  },
  {
    id: "metaphor",
    label: "Far metaphor",
    how: "A big image from a world far from the product that carries the ambition or the feeling.",
    proof: "Amazon, Oracle, Caterpillar, Patagonia",
  },
  {
    id: "picture",
    label: "Picture compound",
    how: "Two plain words that together make a picture you can draw. Never adjective plus category noun.",
    proof: "Snowflake, Firefox, Mailchimp, Basecamp",
  },
  {
    id: "bent",
    label: "Bent word",
    how: "A real word or phrase altered once, for a reason you can say in a sentence.",
    proof: "Google (googol), Lego (leg godt), Pinterest",
  },
  {
    id: "coined",
    label: "Coined sound",
    how: "An invented word with a reason behind its sound: hard stops feel quick, soft ones calm. It must not look like Latin.",
    proof: "Kodak, Sonos, Swiffer, Twilio",
  },
  {
    id: "origin",
    label: "Origin story",
    how: "A person, place, myth or in-joke tied to why the thing exists.",
    proof: "Nike, Adidas, Haribo, Duolingo",
  },
] as const;

export type RouteId = (typeof ROUTES)[number]["id"];
export const ROUTE_IDS = ROUTES.map((r) => r.id) as [RouteId, ...RouteId[]];

export const routeLabel = (id: string) => ROUTES.find((r) => r.id === id)?.label ?? id;

export const QUALITY_BAR = [
  "Says a feeling or a behaviour, not the feature list. A name that describes the category is forgettable and hard to own.",
  "Heard once, spelled right. One to three syllables; sayable in English and German.",
  "Surprising for a second, then obviously right.",
  "Has a story that fits in one sentence without the word 'evokes'.",
  "Would look at home next to the names of well-loved products, not in a list of generated domains.",
];

export const AVOID = [
  "Latin-sounding mashups such as Lumora, Nexora, Veridia, Zenvio.",
  "Tacked-on endings and openers: -ly, -ify, -io, -ai, -hub, -labs, get-, try-.",
  "The stock shelf: Nova, Lumen, Zenith, Apex, Nexus, Pulse, Flux, Orbit, Echo, Atlas, Spark, Forge, Beacon.",
  "Adjective plus noun with no tension: Brightpath, Clearflow, Smartbase.",
  "Dropped vowels and random double letters.",
];

export function methodText(): string {
  return [
    "How strong product names are made. Spread candidates across these routes:",
    ...ROUTES.map((r) => `- ${r.label}: ${r.how} (${r.proof})`),
    "",
    "Single dictionary words are nearly all taken, so include two-word pictures, bent words and coinages.",
    "",
    "A name is good enough when it:",
    ...QUALITY_BAR.map((q) => `- ${q}`),
    "",
    "Reads as generated, so leave it out:",
    ...AVOID.map((a) => `- ${a}`),
  ].join("\n");
}

/**
 * Different people find different names. Each lens is worked on its own, without seeing the
 * others, which is what keeps one habit from colouring the whole list.
 */
export const LENSES = [
  {
    id: "observer",
    label: "The observer",
    how: "Picture one particular person at the exact moment this product matters. Where are they, what is on the table, what do they mutter, which small gesture or sound happens? Name from those details, not from the product category.",
  },
  {
    id: "outsider",
    label: "The outsider",
    how: "You know nothing about software. You work in the trades and places suggested by the words you are handed, and you explain this thing to a colleague with a word or image from your own working life.",
  },
  {
    id: "talker",
    label: "The talker",
    how: "Names come from how people actually speak: sayings, nicknames, in-jokes, playground and kitchen-table words, in English and German. What would a witty friend call it as a joke that then sticks? Bend a saying.",
  },
  {
    id: "ear",
    label: "The ear",
    how: "Say everything out loud. Rhythm, rhyme, onomatopoeia, child language, a coinage that is fun to repeat. The sound should behave the way the product feels.",
  },
] as const;
