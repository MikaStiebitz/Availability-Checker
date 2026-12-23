"use client";

import { useEffect, useState } from "react";
import { Copy } from "@/components/icons";
import Snippet, { useCopy } from "@/components/Snippet";
import Tabs from "@/components/Tabs";

interface Target {
  id: string;
  label: string;
  where: string;
  code: (origin: string) => string;
  note?: string;
}

const REPO = "MikaStiebitz/Availability-Checker";

const TARGETS: Target[] = [
  {
    id: "npx",
    label: "Any agent (npx)",
    where: "Terminal. Detects your installed agents and asks where to put it.",
    code: () => `npx skills add ${REPO}`,
  },
  {
    id: "claude",
    label: "Claude Code",
    where: "Terminal, installs for all your projects",
    code: (o) => `curl -fsSL ${o}/skill.md --create-dirs -o ~/.claude/skills/creative-naming/SKILL.md`,
    note: "Use .claude/skills/creative-naming/SKILL.md inside a project to install it for that project only.",
  },
  {
    id: "agents",
    label: "Codex / Gemini CLI",
    where: "Terminal, ~/.agents/skills is read by both",
    code: (o) => `curl -fsSL ${o}/skill.md --create-dirs -o ~/.agents/skills/creative-naming/SKILL.md`,
    note: "Also works at ~/.codex/skills (Codex) and ~/.gemini/skills (Gemini CLI).",
  },
  {
    id: "manual",
    label: "Manual",
    where: "Any agent that supports SKILL.md",
    code: () => "creative-naming/\n  SKILL.md   <- download it below",
    note: "Put the folder in your agent's skills directory. For Claude Desktop or claude.ai, zip the creative-naming folder and upload it under Settings > Capabilities > Skills.",
  },
];

const PROMPT = "Invent names for a privacy-first note app. Use creative-naming.";

export default function SkillSection() {
  const [origin, setOrigin] = useState("https://your-domain.com");
  const [active, setActive] = useState(TARGETS[0].id);
  const { copied, copy } = useCopy();
  useEffect(() => setOrigin(window.location.origin), []);

  const target = TARGETS.find((t) => t.id === active)!;

  async function copySkill() {
    try {
      await copy(await (await fetch("/skill.md")).text());
    } catch {}
  }

  return (
    <section className="panel mcp" aria-labelledby="skill">
      <div className="panel-head">
        <h2 id="skill">Add the naming skill</h2>
        <span className="muted">creative-naming · SKILL.md</span>
      </div>

      <Tabs id="install" label="Install method" items={TARGETS} active={active} onChange={setActive} />

      <div className="guide" role="tabpanel" id="install-panel" aria-labelledby={`install-${active}`}>
        <p className="small muted">{target.where}</p>
        <Snippet code={target.code(origin)} label="command" />
        {target.note && <p className="small muted">{target.note}</p>}
        <div className="row">
          <a className="btn" href="/skill.md" download="SKILL.md">
            Download SKILL.md
          </a>
          <button type="button" className="btn" onClick={copySkill}>
            <Copy /> {copied ? "Copied" : "Copy skill text"}
          </button>
          <a className="btn" href="/skill.md" target="_blank" rel="noreferrer">
            Preview
          </a>
        </div>
      </div>

      <h3 className="sub-h">Then ask</h3>
      <Snippet code={PROMPT} label="prompt" wrap />
    </section>
  );
}
