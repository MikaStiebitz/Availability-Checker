"use client";

import type { Row } from "@/components/useNaming";
import { useCopy } from "@/components/Snippet";
import { summarize, type NameSummary } from "@/lib/score";

const STORE: Record<string, [string, string]> = {
  none: ["ok", "clear"],
  similar: ["warn", "similar"],
  exact: ["bad", "taken"],
  error: ["warn", "unknown"],
};

function domain(s: NameSummary, tld: string): [string, string] {
  const ends = (d: string) => d.endsWith(`.${tld}`);
  if (s.domainsFree.some(ends)) return ["ok", "free"];
  if (s.domainsTaken.some(ends)) return ["bad", "taken"];
  return ["warn", "unknown"];
}

/** Best first; names still being checked keep their place at the end. */
export function rank(rows: Row[]) {
  return rows
    .map((row) => ({ row, s: row.data ? summarize(row.data) : null }))
    .sort((a, b) => (b.s?.score ?? -1) - (a.s?.score ?? -1));
}

interface Props {
  rows: Row[];
  busy: boolean;
  status?: string;
  selected?: string;
  onSelect: (name: string) => void;
  onMore?: () => void;
}

export default function Ranking({ rows, busy, status, selected, onSelect, onMore }: Props) {
  const { copied, copy } = useCopy();
  // Order only settles once everything is in, so rows never jump while you read them.
  const list = busy ? rows.map((row) => ({ row, s: row.data ? summarize(row.data) : null })) : rank(rows);
  const best = !busy && rows.length > 1 && (list[0]?.s?.score ?? 0) >= 70 ? list[0].row.name : null;

  const text = () =>
    list
      .map(({ row, s }) => (s ? `${row.name}\t${s.score}/100\tfree: ${s.domainsFree.join(" ") || "none"}` : `${row.name}\tnot checked`))
      .join("\n");

  return (
    <section className="panel" aria-label="Ranking">
      <div className="panel-head">
        <h2>{status ?? "Ranking"}</h2>
        <div className="head-actions">
          {onMore && (
            <button type="button" className="btn icon" onClick={onMore} disabled={busy}>
              More names
            </button>
          )}
          <button type="button" className="btn icon" onClick={() => copy(text())} disabled={busy}>
            {copied ? "Copied" : "Copy list"}
          </button>
        </div>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Score</th>
              <th>.com</th>
              <th>.de</th>
              <th>iOS</th>
              <th>Android</th>
            </tr>
          </thead>
          <tbody>
            {list.map(({ row, s }) => (
              <tr key={row.name} className={selected === row.name ? "on" : undefined} onClick={() => s && onSelect(row.name)}>
                <td>
                  {best === row.name && <span className="best">Best</span>}
                  <button type="button" className="pick" aria-pressed={selected === row.name} disabled={!s}>
                    {row.name}
                  </button>
                </td>
                {s ? (
                  <>
                    <td>
                      <span className="meter" role="img" aria-label={`Score ${s.score} of 100`}>
                        <span className={`fill ${s.verdict}`} style={{ width: `${s.score}%` }} />
                      </span>
                      <span className="num">{s.score}</span>
                    </td>
                    {[domain(s, "com"), domain(s, "de"), STORE[s.ios], STORE[s.android]].map(([kind, word], i) => (
                      <td key={i}>
                        <span className={`tag ${kind}`}>{word}</span>
                      </td>
                    ))}
                  </>
                ) : (
                  <td colSpan={5}>{row.error ? <span className="err">{row.error}</span> : <span className="spin" aria-label="Checking" />}</td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
