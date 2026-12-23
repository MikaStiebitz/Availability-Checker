<div align="center">

<img src="docs/banner.svg" alt="Namevet: is your name actually free?" width="100%">

<br>

[![Next.js](https://img.shields.io/badge/Next.js-16-000?logo=nextdotjs&logoColor=white)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![MCP](https://img.shields.io/badge/MCP-Streamable_HTTP-4338ca)](https://modelcontextprotocol.io)
[![License: MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)
[![Checks need no keys](https://img.shields.io/badge/checks-no_API_keys-5eead4)](#configuration)

**Check a name before you fall in love with it.** Domains, App Store, Google Play, web search and trademark registers, for one name or a whole list.
Use it in the browser, or let your AI agent use it over MCP.

[Quick start](#quick-start) · [Use with AI agents](#use-with-ai-agents) · [What it checks](#what-it-checks) · [Deploy](#deploy)

</div>

<br>

<p align="center">
  <img src="docs/screenshot.jpg" alt="Namevet ranking a list of names by what is still free" width="820">
</p>

## Why

Name generators mostly return the same smooth nothing: Lumora, Zenvio, anything with `-ly`. And each candidate then needs a registrar, two app stores, Google and two trademark registers. Namevet runs those checks in one go and ranks the list. For the names themselves, its skill and MCP server give your own agent a better method.

## Features

- **Domains.** 10 TLDs per name via RDAP (authoritative), with a DNS fallback for TLDs without RDAP.
- **Free alternatives.** Tries other TLDs, a few prefixes (`join`, `with`, `hey`) and the `app` suffix, and returns what is free.
- **App Store and Google Play.** Exact, similar or no match, with the competing listings.
- **Web.** Exact-phrase search: inline results with a Google or Brave key, deep links without.
- **Trademark registers.** DPMA, EUIPO, TMview and WIPO links with Nice classes 9, 35 and 42.
- **Ranking.** A 0-100 score per name, so a list of 25 becomes an ordered shortlist. A lookup that could not be completed is shown as unchecked, not as taken.
- **GitHub.** Optional handle and repo-name check for developer tools, via MCP.
- **Creative naming skill.** The same method as a `SKILL.md` for coding agents.
- **MCP server.** Nine tools and a `name_product` prompt, including `check_names` for whole lists. Works with Claude, Codex, Gemini CLI, Cursor, VS Code and anything that speaks MCP.
- **No database.** One Next.js app. Every check works without keys.

## Quick start

```bash
npm install
npm run dev
```

Open <http://localhost:3000>. Paste one name or several, comma or line separated.

## What it checks

| Check | Source | Confidence |
|---|---|---|
| Domains | RDAP (.com, .de, .app, .dev, .ai, ...). TLDs without RDAP (.io, .co, ...) use a DNS lookup, marked `dns guess` | RDAP: high. DNS: heuristic |
| Suggestions | Variants of the name, each checked like a normal domain | same as above |
| App Store | iTunes Search API | good |
| Google Play | [`google-play-scraper`](https://github.com/facundoolano/google-play-scraper) (unofficial, can break when Google changes markup) | good, fragile |
| Web | Google Programmable Search or Brave Search if a key is set, otherwise links | links only without a key |
| Registers | Deep links to DPMAregister, EUIPO eSearch, TMview, WIPO Brand DB | manual review |

> [!IMPORTANT]
> DPMA, EUIPO and TMview have no free public search API, so those are deliberate link-outs. A free domain and "no store match" are **not** trademark clearance. Review the registers for every name you shortlist.

### Score

`score = domains (50) + stores (50)`. `.com` is worth 22, `.de` 18, the other TLDs up to 10; each store gives 25 for no match, 12 for similar names, 0 for an exact match. It is a screening heuristic, not legal advice.

## Use with AI agents

The MCP endpoint is `/mcp` (Streamable HTTP). Replace `<URL>` with `http://localhost:3000/mcp` or your deployed `https://.../mcp`. The `/agents` page shows the same snippets with copy buttons and your own URL filled in.

| Agent | Setup |
|---|---|
| **Claude Code** | `claude mcp add --transport http namevet <URL>` (add `--scope user` for all projects), or `.mcp.json`: `{"mcpServers":{"namevet":{"type":"http","url":"<URL>"}}}` |
| **Claude Desktop** | `claude_desktop_config.json`: `{"mcpServers":{"namevet":{"command":"npx","args":["-y","mcp-remote","<URL>"]}}}`, then restart. With a public https URL: Settings > Connectors > Add custom connector |
| **claude.ai** | Public https URL required. Settings > Connectors > Add custom connector. No static bearer token support, so leave `MCP_AUTH_TOKEN` unset |
| **Codex** | `codex mcp add namevet --url <URL>`, or `~/.codex/config.toml`: `[mcp_servers.namevet]` with `url = "<URL>"` |
| **Gemini CLI** | `gemini mcp add --transport http namevet <URL>` |
| **Cursor** | `.cursor/mcp.json`: `{"mcpServers":{"namevet":{"url":"<URL>"}}}` |
| **VS Code (Copilot)** | `.vscode/mcp.json`: `{"servers":{"namevet":{"type":"http","url":"<URL>"}}}` |
| **Anything else** | Any client with Streamable HTTP. stdio-only clients: `npx -y mcp-remote <URL>` |

Auth is optional. Set `MCP_AUTH_TOKEN` and the server requires `Authorization: Bearer <token>`. Add it with `--header "Authorization: Bearer <token>"` (Claude Code, Gemini CLI) or `--bearer-token-env-var` (Codex).

Then just ask:

> Name my product with namevet: a habit tracker that forgives missed days. Screen your best candidates and show me the top five.

### Skill: creative naming

[`skills/creative-naming/SKILL.md`](skills/creative-naming/SKILL.md) teaches an agent six ways strong names are built and what reads as generated, then has it vet candidates through Namevet before recommending anything. It works best together with the MCP server above.

**Install**

```bash
# any agent, detects what you have installed
npx skills add MikaStiebitz/Availability-Checker

# Claude Code (all projects)
curl -fsSL https://raw.githubusercontent.com/MikaStiebitz/Availability-Checker/main/skills/creative-naming/SKILL.md \
  --create-dirs -o ~/.claude/skills/creative-naming/SKILL.md

# Codex and Gemini CLI
curl -fsSL https://raw.githubusercontent.com/MikaStiebitz/Availability-Checker/main/skills/creative-naming/SKILL.md \
  --create-dirs -o ~/.agents/skills/creative-naming/SKILL.md
```

A deployed Namevet also serves the file at `/skill.md`, and the `/agents` page has copy and download buttons. For project-only use, put it in `.claude/skills/creative-naming/` (Claude Code) or `.agents/skills/creative-naming/` (Codex, Gemini CLI). For Claude Desktop or claude.ai, zip the `creative-naming` folder and upload it under Settings > Capabilities > Skills.

Then ask: *"Invent names for a privacy-first note app. Use creative-naming."*

### Tools

| Tool | What it does |
|---|---|
| `start_naming` | The naming method plus a random draw of words to think with |
| `check_names` | **Batch.** Up to 25 names in, ranked result out: score, free and taken domains, store verdicts, notes. `details: true` for full data |
| `check_name` | Full check of one name |
| `check_domains` | Availability per TLD |
| `suggest_domains` | Free alternative domains |
| `check_app_stores` | App Store and Google Play |
| `check_github` | GitHub user/org handle and repo name collisions (set `GITHUB_TOKEN` for batches) |
| `check_web` | Exact-phrase web search |
| `trademark_links` | DPMA, EUIPO, TMview, WIPO links with Nice classes |

## HTTP API

```bash
curl "http://localhost:3000/api/check?name=Namevet&tlds=com,de,app"
curl "http://localhost:3000/api/suggest?name=Namevet"
```

## Configuration

Everything works without configuration. Copy `.env.example` to `.env.local` to set any of these.

| Variable | Effect |
|---|---|
| `GOOGLE_CSE_KEY`, `GOOGLE_CSE_CX` | Inline Google results and result count in the Web section |
| `BRAVE_API_KEY` | Inline Brave results instead (used if no Google keys) |
| `GITHUB_TOKEN` | Raises GitHub API limits for `check_github` (unauthenticated: 10 searches per minute) |
| `MCP_AUTH_TOKEN` | Require a bearer token on `/mcp` |
| `NEXT_PUBLIC_CONTACT_EMAIL` | Shown on `/impressum` |

## Deploy

```bash
npx vercel
```

or import the repository in Vercel. It needs no build settings. The web page and `/api/*` have no authentication, so add rate limiting or protect the deployment if you make it public.

## Project layout

```
app/            pages, /api routes, the /mcp server and /skill.md
components/     UI (checker, ranking, name card, agent setup)
lib/            checks: domains, stores, web, trademarks, scoring; naming method for MCP
skills/         the creative-naming agent skill
docs/           banner and screenshot
```

## Roadmap

- EUIPO trademark API integration (needs registered credentials)
- Social handle checks (X, Instagram) and npm / PyPI package names
- Retry and caching for registry lookups
- Shareable result links

## Impressum

The `/impressum` page holds the provider details required in Germany (§ 5 DDG). Set your own details in `app/impressum/page.tsx` if you fork this.

## License

[MIT](LICENSE) © Mika Stiebitz
