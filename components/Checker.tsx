"use client";

import { useRef, useState } from "react";
import { Search } from "@/components/icons";
import NameCard from "@/components/NameCard";
import Ranking, { rank, type Row } from "@/components/Ranking";

const MAX_NAMES = 25;
const EXAMPLES = ["Marmalade, Drumlin, Gumption", "Kettle"];

function parseNames(input: string): string[] {
  const out = new Map<string, string>();
  for (const part of input.split(/[,;\n]/)) {
    const name = part.trim().replace(/\s+/g, " ").slice(0, 40);
    if (name && !out.has(name.toLowerCase())) out.set(name.toLowerCase(), name);
  }
  return [...out.values()];
}

export default function Checker() {
  const [input, setInput] = useState("");
  const [rows, setRows] = useState<Row[]>([]);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [picked, setPicked] = useState<string | null>(null);
  const run = useRef(0);

  async function check(value: string) {
    const all = parseNames(value);
    const names = all.slice(0, MAX_NAMES);
    if (!names.length) return;
    const id = ++run.current;
    setBusy(true);
    setPicked(null);
    setNotice(all.length > MAX_NAMES ? `Checking the first ${MAX_NAMES} of ${all.length} names.` : "");
    setRows(names.map((name) => ({ name })));

    const patch = (name: string, change: Partial<Row>) => {
      if (run.current === id) setRows((list) => list.map((r) => (r.name === name ? { ...r, ...change } : r)));
    };
    let next = 0;
    const worker = async () => {
      while (next < names.length && run.current === id) {
        const name = names[next++];
        try {
          const res = await fetch(`/api/check?name=${encodeURIComponent(name)}`);
          if (!res.ok) throw new Error((await res.json().catch(() => null))?.error ?? `HTTP ${res.status}`);
          patch(name, { data: await res.json() });
        } catch (err) {
          patch(name, { error: err instanceof Error ? err.message : "Check failed." });
        }
      }
    };
    await Promise.all(Array.from({ length: 4 }, worker));
    if (run.current === id) setBusy(false);
  }

  // Until you pick a row, the best one opens once everything is in.
  const shown = rows.find((r) => r.name === picked && r.data) ?? (busy ? undefined : rank(rows).find((x) => x.row.data)?.row);

  return (
    <>
      <form
        className="search"
        onSubmit={(e) => {
          e.preventDefault();
          if (!busy) check(input);
        }}
      >
        <Search />
        <textarea
          value={input}
          rows={1}
          aria-label="Names to check"
          placeholder="Names, separated by commas"
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              e.currentTarget.form?.requestSubmit();
            }
          }}
          autoComplete="off"
          spellCheck={false}
        />
        <button className="btn-primary" disabled={busy || !input.trim()}>
          Check
        </button>
      </form>

      {!rows.length && (
        <p className="examples">
          Try
          {EXAMPLES.map((ex) => (
            <button
              key={ex}
              type="button"
              className="pill"
              onClick={() => {
                setInput(ex);
                check(ex);
              }}
            >
              {ex}
            </button>
          ))}
        </p>
      )}

      <p className="sr-only" aria-live="polite">
        {busy ? "Checking availability" : rows.length ? `${rows.length} names checked` : ""}
      </p>
      {notice && <p className="note">{notice}</p>}

      {rows.length > 0 && <Ranking rows={rows} busy={busy} selected={shown?.name} onSelect={setPicked} />}

      {shown?.data && (
        <div className="results">
          <NameCard key={shown.name} data={shown.data} />
        </div>
      )}
    </>
  );
}
