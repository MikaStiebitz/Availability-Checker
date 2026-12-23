"use client";

import { useRef, useState } from "react";
import type { FullCheck } from "@/lib/check";
import type { Room } from "@/components/Wall";
import type { Brief, Candidate, Generation } from "@/lib/generate";
import type { Cut, StudioEvent } from "@/lib/studio";

export const MAX_CHECK = 25;

export interface Row {
  name: string;
  story?: string;
  route?: Candidate["route"];
  data?: FullCheck;
  error?: string;
}

type Event = StudioEvent | ({ type: "candidates" } & Generation) | { type: "done" } | { type: "error"; message: string };

export type Stage = Extract<StudioEvent, { type: "stage" }>["stage"];

export interface Studio {
  stage: Stage;
  rooms: Room[];
  cut: Cut[];
}

const key = (s: string) => s.trim().toLowerCase();

export function parseNames(input: string): string[] {
  const out = new Map<string, string>();
  for (const part of input.split(/[,;\n]/)) {
    const name = part.trim().replace(/\s+/g, " ").slice(0, 40);
    if (name && !out.has(key(name))) out.set(key(name), name);
  }
  return [...out.values()];
}

/** State for both modes: the rows on screen and whatever is currently filling them. */
export function useNaming() {
  const [rows, setRows] = useState<Row[]>([]);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [source, setSource] = useState<Generation["source"] | null>(null);
  const [studio, setStudio] = useState<Studio | null>(null);
  const run = useRef<AbortController | null>(null);

  function begin() {
    run.current?.abort();
    const ctl = new AbortController();
    run.current = ctl;
    setBusy(true);
    setNotice("");
    setError("");
    return ctl;
  }

  function finish(ctl: AbortController) {
    if (run.current !== ctl) return;
    run.current = null;
    setBusy(false);
  }

  const patch = (name: string, change: Partial<Row>) =>
    setRows((all) => all.map((r) => (r.name === name ? { ...r, ...change } : r)));

  function reset() {
    run.current?.abort();
    run.current = null;
    setRows([]);
    setBusy(false);
    setNotice("");
    setError("");
    setSource(null);
    setStudio(null);
  }

  /** Stop waiting and drop rows that never got a result. */
  function stop() {
    run.current?.abort();
    run.current = null;
    setRows((all) => all.filter((r) => r.data || r.error));
    setBusy(false);
  }

  async function check(input: string) {
    const all = parseNames(input);
    const names = all.slice(0, MAX_CHECK);
    if (!names.length) return;
    const ctl = begin();
    setSource(null);
    setStudio(null);
    setRows(names.map((name) => ({ name })));
    if (all.length > MAX_CHECK) setNotice(`Checking the first ${MAX_CHECK} of ${all.length} names.`);

    let next = 0;
    const worker = async () => {
      while (next < names.length && !ctl.signal.aborted) {
        const name = names[next++];
        try {
          const res = await fetch(`/api/check?name=${encodeURIComponent(name)}`, { signal: ctl.signal });
          if (!res.ok) throw new Error((await res.json().catch(() => null))?.error ?? `HTTP ${res.status}`);
          patch(name, { data: await res.json() });
        } catch (err) {
          if (!ctl.signal.aborted) patch(name, { error: err instanceof Error ? err.message : "Check failed." });
        }
      }
    };
    await Promise.all(Array.from({ length: 4 }, worker));
    finish(ctl);
  }

  /** `keep` appends to the list on screen instead of replacing it. */
  async function invent(brief: Brief, keep = false) {
    const ctl = begin();
    const before = keep ? rows.filter((r) => r.data) : [];
    setRows(before);
    setStudio(null);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...brief, avoid: before.map((r) => r.name) }),
        signal: ctl.signal,
      });
      if (!res.ok || !res.body) throw new Error((await res.json().catch(() => null))?.error ?? `HTTP ${res.status}`);

      const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
      let buffer = "";
      let complete = false;
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += value;
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines.filter(Boolean)) {
          const ev: Event = JSON.parse(line);
          if (ev.type === "stage") {
            setStudio((s) => (s ? { ...s, stage: ev.stage } : { stage: ev.stage, rooms: [], cut: [] }));
          } else if (ev.type === "scraps") {
            setStudio((s) => s && { ...s, rooms: [...s.rooms, { lens: ev.lens, scraps: ev.scraps }] });
          } else if (ev.type === "cut") {
            setStudio((s) => s && { ...s, cut: ev.cut });
          } else if (ev.type === "candidates") {
            // Appended, not replaced: the studio can send a second round.
            setSource(ev.source);
            setRows((all) => [...all, ...ev.candidates.map(({ name, route, story }) => ({ name, route, story }))]);
          } else if (ev.type === "checked") patch(ev.name, { data: ev.data });
          else if (ev.type === "error") throw new Error(ev.message);
          else complete = true;
        }
      }
      if (!complete) throw new Error("The connection dropped before all names were checked.");
    } catch (err) {
      if (ctl.signal.aborted) return;
      setError(err instanceof Error ? err.message : "Generation failed.");
      setRows((all) => all.filter((r) => r.data));
    }
    finish(ctl);
  }

  return { rows, busy, notice, error, source, studio, check, invent, stop, reset };
}
