"use client";

import { useState } from "react";
import { Arrow, Globe, Phone, Search, Spark } from "@/components/icons";
import type { FullCheck } from "@/lib/check";
import { summarize } from "@/lib/score";
import type { Suggestion } from "@/lib/suggest";

const WORD: Record<string, string> = { available: "free", taken: "taken", unknown: "unknown", exact: "name in use", similar: "similar names", none: "clear", error: "unknown" };
const KIND: Record<string, string> = { available: "ok", taken: "bad", unknown: "warn", exact: "bad", similar: "warn", none: "ok", error: "warn" };
const VERDICT = { promising: "Looks promising", mixed: "Mixed", crowded: "Crowded" };

function Ext({ href, className, title, children }: { href: string; className?: string; title?: string; children: React.ReactNode }) {
  return (
    <a href={href} className={className} title={title} target="_blank" rel="noreferrer">
      {children}
    </a>
  );
}

export default function NameCard({ data, story, onLikeThis }: { data: FullCheck; story?: string; onLikeThis?: () => void }) {
  const [sugg, setSugg] = useState<Suggestion[] | null>(null);
  const [loading, setLoading] = useState(false);
  const s = summarize(data);

  async function suggest() {
    setLoading(true);
    try {
      const res = await fetch(`/api/suggest?name=${encodeURIComponent(data.name)}`);
      setSugg((await res.json()).suggestions ?? []);
    } catch {
      setSugg([]);
    }
    setLoading(false);
  }

  return (
    <article className="card">
      <header className="card-head">
        <div>
          <h2 className="name">{data.name}</h2>
          {story && <p className="story">{story}</p>}
        </div>
        <div className="score">
          <span className={`ring ${s.verdict}`}>{s.score}</span>
          <span className="muted">{VERDICT[s.verdict]}</span>
          {onLikeThis && (
            <button type="button" className="btn" onClick={onLikeThis}>
              <Spark /> More like this
            </button>
          )}
        </div>
      </header>

      <div className="bento">
        <section className="box wide">
          <h3>
            <Globe /> Domains{" "}
            <span className="count">
              {s.domainsFree.length}/{data.domains.length} free
            </span>
          </h3>
          <div className="tiles">
            {data.domains.map((d) => (
              <Ext
                key={d.domain}
                className={`tile ${KIND[d.status]}`}
                href={d.status === "available" ? d.registerUrl! : `https://${d.domain}`}
                title={d.registrar ? `${d.registrar}${d.expires ? `, expires ${d.expires}` : ""}` : undefined}
              >
                <b>{d.domain}</b>
                <span>
                  {WORD[d.status]}
                  {d.method === "dns" && d.status !== "unknown" ? " · dns guess" : ""}
                </span>
              </Ext>
            ))}
          </div>
          <div className="row">
            <button type="button" className="btn" onClick={suggest} disabled={loading}>
              <Spark /> {loading ? "Searching…" : "Suggest free alternatives"}
            </button>
          </div>
          {sugg && (
            <div className="tiles sugg">
              {sugg.length === 0 && <span className="muted">No free variants found.</span>}
              {sugg.map((x) => (
                <Ext key={x.domain} className="tile ok" href={x.registerUrl!}>
                  <b>{x.domain}</b>
                  <span>{x.kind}</span>
                </Ext>
              ))}
            </div>
          )}
        </section>

        <section className="box">
          <h3>
            <Phone /> App stores
          </h3>
          {data.stores.map((st) => (
            <div className="store" key={st.store}>
              <div className="store-head">
                <b>{st.store === "app-store" ? "App Store" : "Google Play"}</b>
                <span className={`tag ${KIND[st.verdict]}`}>{WORD[st.verdict]}</span>
              </div>
              {st.error && <p className="err small">{st.error}</p>}
              <ul className="list">
                {(st.verdict === "none" ? [] : st.hits.slice(0, 3)).map((h) => (
                  <li key={h.url}>
                    <Ext href={h.url}>{h.title}</Ext>
                    <span className="muted"> · {h.developer}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>

        <section className="box">
          <h3>
            <Search /> Web and trademarks
          </h3>
          {data.web.hits.length > 0 && (
            <ul className="list">
              {data.web.hits.map((h) => (
                <li key={h.url}>
                  <Ext href={h.url}>{h.title}</Ext>
                </li>
              ))}
            </ul>
          )}
          {data.web.error && <p className="err small">{data.web.error}</p>}
          <h4>Web</h4>
          <div className="links">
            {data.web.links.map((l) => (
              <Ext key={l.url} className="pill" href={l.url}>
                {l.label} <Arrow />
              </Ext>
            ))}
          </div>
          <h4>Trademarks, classes {data.trademarks.classes.map((c) => c.n).join(", ")}</h4>
          <div className="links">
            {data.trademarks.links.map((l) => (
              <Ext key={l.id} className="pill" href={l.url} title={l.note}>
                {l.label} <Arrow />
              </Ext>
            ))}
          </div>
        </section>
      </div>
    </article>
  );
}
