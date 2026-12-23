"use client";

import { useEffect, useState } from "react";
import { Search, Spark } from "@/components/icons";
import NameCard from "@/components/NameCard";
import Ranking, { rank } from "@/components/Ranking";
import { useNaming, type Stage } from "@/components/useNaming";

type Mode = "invent" | "check";

const STAGES: Record<Stage, string> = {
  wall: "Brainstorming…",
  edit: "Picking the best…",
  check: "Checking availability…",
  redraft: "Trying a second round…",
};
const EXAMPLES = ["Marmalade, Drumlin, Gumption", "Kettle"];
const TONES = ["Warm", "Dry", "Playful", "Technical", "Premium", "Rebellious"];

export default function Workbench({ ai }: { ai: boolean }) {
  // Without a model, checking is the part that works, so it opens first.
  const [mode, setMode] = useState<Mode>(ai ? "invent" : "check");
  const [names, setNames] = useState("");
  const [what, setWhat] = useState("");
  const [tones, setTones] = useState<string[]>([]);
  const [picked, setPicked] = useState<string | null>(null);
  const { rows, busy, notice, error, source, studio, check, invent, stop, reset } = useNaming();

  useEffect(() => {
    const hash = window.location.hash.slice(1);
    if (hash === "invent" || hash === "check") setMode(hash);
  }, []);

  function pick(next: Mode) {
    if (next === mode) return;
    reset();
    setPicked(null);
    setMode(next);
    window.history.replaceState(null, "", `#${next}`);
  }

  const brief = { what, tone: tones.join(", ") || undefined };
  const canInvent = what.trim().length >= 8;
  // Until you pick a row, the best one opens once everything is in.
  const shown = rows.find((r) => r.name === picked && r.data) ?? (busy ? undefined : rank(rows).find((x) => x.row.data)?.row);
  const stage = studio ? STAGES[studio.stage] : mode === "invent" ? "Starting…" : "Checking availability…";

  const submitOnEnter = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      e.currentTarget.form?.requestSubmit();
    }
  };

  return (
    <>
      <div className="tabs modes" role="group" aria-label="What do you need?">
        <button type="button" aria-pressed={mode === "invent"} onClick={() => pick("invent")}>
          Invent
        </button>
        <button type="button" aria-pressed={mode === "check"} onClick={() => pick("check")}>
          Check
        </button>
      </div>

      <form
        className="search"
        onSubmit={(e) => {
          e.preventDefault();
          setPicked(null);
          if (mode === "check") check(names);
          else if (canInvent && !busy) invent(brief);
        }}
      >
        {mode === "invent" ? <Spark /> : <Search />}
        {mode === "invent" ? (
          <textarea
            key="what"
            value={what}
            rows={1}
            maxLength={600}
            aria-label="What are you building?"
            placeholder="What are you building?"
            onChange={(e) => setWhat(e.target.value)}
            onKeyDown={submitOnEnter}
          />
        ) : (
          <textarea
            key="names"
            value={names}
            rows={1}
            aria-label="Names to check"
            placeholder="Names, separated by commas"
            onChange={(e) => setNames(e.target.value)}
            onKeyDown={submitOnEnter}
            autoComplete="off"
            spellCheck={false}
          />
        )}
        {busy && mode === "invent" ? (
          <button key="stop" type="button" className="btn-primary" onClick={stop}>
            Stop
          </button>
        ) : (
          <button key="go" className="btn-primary" disabled={busy || (mode === "invent" ? !canInvent : !names.trim())}>
            {mode === "invent" ? "Invent" : "Check"}
          </button>
        )}
      </form>

      {mode === "invent" && (
        <>
          <div className="examples" role="group" aria-label="Tone">
            {TONES.map((t) => (
              <button
                key={t}
                type="button"
                className="pill"
                aria-pressed={tones.includes(t)}
                onClick={() => setTones((all) => (all.includes(t) ? all.filter((x) => x !== t) : [...all, t]))}
              >
                {t}
              </button>
            ))}
          </div>
          <p className="note">{ai ? "Your description is sent to Anthropic’s Claude." : "AI is not set up on this server, so you get random words."}</p>
        </>
      )}

      {mode === "check" && !rows.length && (
        <p className="examples">
          Try
          {EXAMPLES.map((ex) => (
            <button
              key={ex}
              type="button"
              className="pill"
              onClick={() => {
                setNames(ex);
                check(ex);
              }}
            >
              {ex}
            </button>
          ))}
        </p>
      )}

      <p className="sr-only" aria-live="polite">
        {busy ? stage : rows.length ? `${rows.length} names checked` : ""}
      </p>
      {notice && <p className="note">{notice}</p>}
      {error && (
        <p className="notice err" role="alert">
          {error}
        </p>
      )}

      {busy && !rows.length && (
        <section className="panel working">
          <div className="panel-head">
            <h2>{stage}</h2>
          </div>
          {studio && studio.scraps.length > 0 && (
            <ul className="scraps">
              {studio.scraps.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          )}
          <div className="skel">
            <i />
            <i />
          </div>
        </section>
      )}

      {rows.length > 0 && (
        <Ranking
          rows={rows}
          busy={busy}
          status={busy ? stage : undefined}
          selected={shown?.name}
          onSelect={setPicked}
          onMore={mode === "invent" && source ? () => invent(brief, true) : undefined}
        />
      )}

      {shown?.data && (
        <div className="results">
          <NameCard
            key={shown.name}
            data={shown.data}
            story={shown.story}
            onLikeThis={source === "ai" && !busy ? () => invent({ ...brief, like: [shown.name] }, true) : undefined}
          />
        </div>
      )}
    </>
  );
}
