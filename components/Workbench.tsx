"use client";

import { useEffect, useState } from "react";
import Ledger from "@/components/Ledger";
import { useNaming, type Stage } from "@/components/useNaming";
import Wall from "@/components/Wall";
import { ROUTES } from "@/lib/naming";

type Mode = "check" | "invent";

const STAGES: Record<Stage, string> = {
  wall: "Four people are filling the wall, each from a different angle…",
  edit: "The editor is striking most of it out…",
  check: "Asking the domain registries and app stores…",
  redraft: "Too much was taken. Back to the ideas for another way in…",
};

const EXAMPLES = ["Marmalade, Drumlin, Gumption", "Kettle"];
const BRIEFS = [
  "A habit tracker that forgives a missed day instead of breaking your streak",
  "Invoicing for freelance carpenters and other trades",
  "A library that turns flaky end-to-end tests into reliable ones",
];
const TONES = ["Warm", "Dry", "Playful", "Technical", "Premium", "Rebellious"];

export default function Workbench() {
  const [mode, setMode] = useState<Mode>("invent");
  const [names, setNames] = useState("");
  const [what, setWhat] = useState("");
  const [tones, setTones] = useState<string[]>([]);
  const [ai, setAi] = useState<boolean | null>(null);
  const { rows, busy, notice, error, source, studio, check, invent, stop, reset } = useNaming();

  useEffect(() => {
    if (window.location.hash === "#check") setMode("check");
    fetch("/api/generate")
      .then((r) => r.json())
      .then((j) => setAi(Boolean(j.ai)))
      .catch(() => setAi(null));
  }, []);

  function pick(next: Mode) {
    if (next === mode) return;
    reset();
    setMode(next);
    window.history.replaceState(null, "", next === "check" ? "#check" : window.location.pathname);
  }

  const brief = { what, tone: tones.join(", ") || undefined };
  const canInvent = what.trim().length >= 8;
  const checked = rows.filter((r) => r.data || r.error).length;

  const submitOnEnter = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      e.currentTarget.form?.requestSubmit();
    }
  };

  return (
    <>
      <div className="switch" role="group" aria-label="What do you need?">
        <button type="button" aria-pressed={mode === "invent"} onClick={() => pick("invent")}>
          Invent names for me
        </button>
        <button type="button" aria-pressed={mode === "check"} onClick={() => pick("check")}>
          Check names I have
        </button>
      </div>

      {mode === "check" ? (
        <form
          className="ask"
          onSubmit={(e) => {
            e.preventDefault();
            check(names);
          }}
        >
          <textarea
            value={names}
            rows={1}
            aria-label="Names to check"
            placeholder="One name, or several separated by commas"
            onChange={(e) => setNames(e.target.value)}
            onKeyDown={submitOnEnter}
            autoComplete="off"
            spellCheck={false}
          />
          <button className="primary" disabled={busy || !names.trim()}>
            {busy ? "Checking…" : "Check"}
          </button>
        </form>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (canInvent && !busy) invent(brief);
          }}
        >
          <div className="ask">
            <textarea
              value={what}
              rows={2}
              maxLength={600}
              aria-label="What are you naming, and for whom?"
              placeholder="What are you naming, and for whom?"
              onChange={(e) => setWhat(e.target.value)}
              onKeyDown={submitOnEnter}
            />
            {busy ? (
              <button key="stop" type="button" className="primary" onClick={stop}>
                Stop
              </button>
            ) : (
              <button key="go" className="primary" disabled={!canInvent}>
                {ai === false ? "Draw names" : "Invent names"}
              </button>
            )}
          </div>
          <div className="tones" role="group" aria-label="Tone">
            {TONES.map((t) => (
              <button
                key={t}
                type="button"
                className="chip"
                aria-pressed={tones.includes(t)}
                onClick={() => setTones((all) => (all.includes(t) ? all.filter((x) => x !== t) : [...all, t]))}
              >
                {t}
              </button>
            ))}
          </div>
          <p className="hint">
            {ai === false
              ? "No ANTHROPIC_API_KEY on this server, so you get a random draw of real words from unrelated trades, not names written for your product."
              : "Your description is sent to Anthropic’s Claude. A round takes one to three minutes."}
          </p>
        </form>
      )}

      <p className="sr-only" aria-live="polite">
        {busy
          ? studio
            ? STAGES[studio.stage]
            : rows.length
              ? `Checked ${checked} of ${rows.length} names`
              : "Starting"
          : rows.length
            ? `${rows.length} names checked`
            : ""}
      </p>
      {notice && <p className="hint">{notice}</p>}
      {error && (
        <p className="alert" role="alert">
          {error}
        </p>
      )}

      {busy && mode === "invent" && (
        <p className="stage" aria-hidden>
          {studio ? STAGES[studio.stage] : ai === false ? "Drawing words…" : "Opening the studio…"}
        </p>
      )}

      {studio && busy && !rows.length && <Wall rooms={studio.rooms} cut={studio.cut} kept={[]} />}

      {rows.length > 0 && (
        <Ledger
          rows={rows}
          busy={busy}
          onLikeThis={source === "ai" ? (name) => invent({ ...brief, like: [name] }, true) : undefined}
          onMore={mode === "invent" && source ? () => invent(brief, true) : undefined}
          moreLabel={source === "wordbank" ? "Draw 12 more" : "Run another round"}
        />
      )}

      {studio && rows.length > 0 && studio.rooms.length > 0 && (
        <details className="floor">
          <summary>See the wall: everything they thought of, and what got cut</summary>
          <Wall rooms={studio.rooms} cut={studio.cut} kept={rows.map((r) => r.name)} />
        </details>
      )}

      {!rows.length && !busy && mode === "check" && (
        <p className="tries">
          Try
          {EXAMPLES.map((ex) => (
            <button
              key={ex}
              type="button"
              className="chip"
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

      {!rows.length && !busy && mode === "invent" && (
        <>
          <p className="tries">
            Try
            {BRIEFS.map((b) => (
              <button key={b} type="button" className="chip" onClick={() => setWhat(b)}>
                {b}
              </button>
            ))}
          </p>
          <section className="routes" aria-labelledby="routes-h">
            <h2 id="routes-h">How good names get made</h2>
            <dl>
              {ROUTES.map((r) => (
                <div key={r.id}>
                  <dt>{r.label}</dt>
                  <dd>
                    {r.how} <span>{r.proof}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        </>
      )}
    </>
  );
}
