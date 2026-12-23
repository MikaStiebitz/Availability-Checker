---
name: creative-naming
description: Invent names for a product, app, startup, library or brand to the standard of well-known companies, then check real availability with the namevet MCP tools. Use whenever the user asks for name ideas, a rebrand, a project or repo name, or "something better than AI names".
---

# Creative naming

Left to habit, a model names everything the same way: smooth Latin-ish syllables, a startup suffix, an "inspiring" word. People spot it at once. This skill replaces habit with the way strong names are actually built, and recommends nothing it has not checked.

## 1. Brief

You need: what it does and for whom, the tone, and hard constraints (languages, must-have TLD, app store, GitHub). Ask at most three questions; otherwise assume and say what you assumed.

## 2. How strong names are built

Spread candidates across at least four of these routes.

| Route | Move | Seen in |
|---|---|---|
| Borrowed word | An everyday, concrete word moved somewhere it has never been, with one quality that fits | Apple, Slack, Notion, Stripe, Ramp, Linear |
| Far metaphor | A big image from a world far from the product that carries the ambition or feeling | Amazon, Oracle, Caterpillar, Patagonia |
| Picture compound | Two plain words that make a picture you can draw | Snowflake, Firefox, Mailchimp, Basecamp |
| Bent word | A real word altered once, for a reason you can say in a sentence | Google (googol), Lego (leg godt), Pinterest |
| Coined sound | Invented for mouthfeel: hard stops feel quick, soft sounds feel calm; never pseudo-Latin | Kodak, Sonos, Swiffer, Twilio |
| Origin story | A person, place, myth or in-joke tied to why the thing exists | Nike, Adidas, Haribo, Duolingo |

A name is good enough when it:

- says a feeling or a behaviour, not the feature list
- can be spelled after hearing it once, in one to three syllables, in English and German
- is surprising for a second, then obviously right
- has a one-sentence story that does not need the word "evokes"
- would look at home next to names of products people love

## 3. What reads as generated

- Latin-sounding mashups: Lumora, Nexora, Veridia, Zenvio
- Tacked-on endings and openers: -ly, -ify, -io, -ai, -hub, -labs, get-, try-
- The stock shelf: Nova, Lumen, Zenith, Apex, Nexus, Pulse, Flux, Orbit, Echo, Atlas, Spark, Forge, Beacon
- Adjective plus noun with no tension: Brightpath, Clearflow, Smartbase
- Dropped vowels, random double letters

## 4. Process

1. If the namevet tools are connected, call `start_naming`. It returns a random draw of words from unrelated trades; follow the associations rather than using them as they are.
2. Think widely before naming: list the feelings, behaviours and physical images around the product, including ones far from software. Write 40 or more candidates.
3. Cut hard. Remove anything from section 3, anything you could not defend in a meeting, anything that needs spelling out. The first word that comes to mind is usually taken and usually dull; keep the second or third association. A single dictionary word is almost always taken on domains and app stores, so send surprising two-word pictures, bent words and coinages too. Allow no more than three names per underlying idea.
4. Check the best 15-25 in one `check_names` call (`github: true` for developer tools). Read the notes, not only the score. `unknown` means the check failed, not that the name is free.
5. Drop what is taken in the way that matters here: primary domain, an app in the same category, a popular repo. A taken .com alone is not fatal if .de or .app is acceptable.
6. If nearly everything is taken, change direction. Do not add a suffix. `suggest_domains` is for keeping a name you already love at another address.
7. Call `trademark_links` for the best two or three.

Without the tools, say so, do steps 2 and 3, and ask the user to run the survivors through the Namevet web page. Never call a name available without a tool result.

## 5. Output

Three to five names, strongest first:

```
Heron
Borrowed word. Waits without fuss, then strikes: a tool for people who review before they ship.
Free: .app, .de | Taken: .com | App Store: similar names | Google Play: clear
Watch out: common surname.
```

Then the best rejected names with the reason (so the user can overrule you), the trademark links, and one line: domain and store checks are not trademark clearance (software is usually Nice classes 9, 35, 42).

Five distinct names beat twenty variations. "Nothing here is good enough, here is the next direction" is a valid answer.
