"use client";

import { useState } from "react";
import Detail from "@/components/Detail";
import { Chevron } from "@/components/icons";
import type { Row } from "@/components/useNaming";
import { routeLabel } from "@/lib/naming";
import { summarize, type NameSummary } from "@/lib/score";

const STORE: Record<string, [string, string]> = {
  none: ["ok", "clear"],
  similar: ["warn", "similar"],
  exact: ["bad", "taken"],
  error: ["unknown", "unchecked"],
};

function domain(s: NameSummary, tld: string): [string, string] {
  const ends = (d: string) => d.endsWith(`.${tld}`);
  if (s.domainsFree.some(ends)) return ["ok", "free"];
  if (s.domainsTaken.some(ends)) return ["bad", "taken"];
  return ["unknown", "unchecked"];
}

function Status({ label, value: [kind, word] }: { label: string; value: [string, string] }) {
  return (
    <span className={`st ${kind}`}>
      <b>{label}</b> {word}
    </span>
  );
}

interface Props {
  rows: Row[];
  busy: boolean;
  onLikeThis?: (name: string) => void;
  onMore?: () => void;
  moreLabel: string;
}

export default function Ledger({ rows, busy, onLikeThis, onMore, moreLabel }: Props) {
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [copied, setCopied] = useState(false);

  const scored = rows.map((row) => ({ row, s: row.data ? summarize(row.data) : null }));
  // Order only settles once everything is in, so rows never jump while you read them.
  const list = busy ? scored : [...scored].sort((a, b) => (b.s?.score ?? -1) - (a.s?.score ?? -1));
  const best = !busy && rows.length > 1 && (list[0]?.s?.score ?? 0) >= 70 ? list[0].row.name : null;
  const pending = rows.filter((r) => !r.data && !r.error).length;

  async function copy() {
    const lines = list.map(({ row, s }) =>
      s ? `${row.name}\t${s.score}/100\tfree: ${s.domainsFree.join(" ") || "none"}` : `${row.name}\tnot checked`,
    );
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {}
  }

  return (
    <section className="ledger" aria-label="Results">
      <header>
        <h2>{pending ? `Checking ${rows.length - pending} of ${rows.length}` : `${rows.length} ${rows.length === 1 ? "name" : "names"}, best first`}</h2>
        <button type="button" className="quiet" onClick={copy} disabled={busy}>
          {copied ? "Copied" : "Copy list"}
        </button>
      </header>

      <ol>
        {list.map(({ row, s }) => {
          const expanded = Boolean(s) && (open[row.name] ?? rows.length === 1);
          const id = `d-${row.name.replace(/[^\p{L}\p{N}]/gu, "-")}`;
          // Flag the score only when a gap could move it noticeably.
          const partial =
            s &&
            (s.domainsUnknown.some((d) => /\.(com|de)$/.test(d)) ||
              s.domainsUnknown.length > (row.data?.domains.length ?? 0) / 2 ||
              s.ios === "error" ||
              s.android === "error");
          return (
            <li key={row.name} className={expanded ? "open" : undefined}>
              <button
                type="button"
                className="row"
                aria-expanded={expanded}
                aria-controls={expanded ? id : undefined}
                disabled={!s}
                onClick={() => setOpen((o) => ({ ...o, [row.name]: !expanded }))}
              >
                <span className="who">
                  <span className={best === row.name ? "name best" : "name"}>{row.name}</span>
                  {row.story && (
                    <span className="story">
                      {row.route && row.route !== "wordbank" && <em>{routeLabel(row.route)}.</em>} {row.story}
                    </span>
                  )}
                </span>

                {s ? (
                  <span className="states">
                    <Status label=".com" value={domain(s, "com")} />
                    <Status label=".de" value={domain(s, "de")} />
                    <Status label="iOS" value={STORE[s.ios]} />
                    <Status label="Android" value={STORE[s.android]} />
                  </span>
                ) : (
                  <span className="states waiting">{row.error ? <span className="st bad">{row.error}</span> : <i />}</span>
                )}

                <span className="score">
                  {s && (
                    <>
                      <b>{s.score}</b>
                      <small>{partial ? "partial" : "of 100"}</small>
                    </>
                  )}
                </span>
                <Chevron />
              </button>

              {expanded && row.data && s && (
                <div id={id} className="detail">
                  {onLikeThis && (
                    <button type="button" className="quiet" onClick={() => onLikeThis(row.name)} disabled={busy}>
                      More like {row.name}
                    </button>
                  )}
                  <Detail data={row.data} />
                </div>
              )}
            </li>
          );
        })}
      </ol>

      <footer>
        <p>The score covers domains and app stores, not trademarks. Check the registers before you commit.</p>
        {onMore && (
          <button type="button" className="secondary" onClick={onMore} disabled={busy}>
            {moreLabel}
          </button>
        )}
      </footer>
    </section>
  );
}
