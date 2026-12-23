/**
 * The naming method, in one place. The MCP prompt and the `start_naming` tool read from here; skills/creative-naming/SKILL.md tells the same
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
