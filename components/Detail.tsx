"use client";

import { useState } from "react";
import { Arrow } from "@/components/icons";
import type { FullCheck } from "@/lib/check";
import type { DomainResult } from "@/lib/domains";
import type { Suggestion } from "@/lib/suggest";

const DOMAIN: Record<DomainResult["status"], [string, string]> = {
  available: ["ok", "free"],
  taken: ["bad", "taken"],
  unknown: ["unknown", "unchecked"],
};
const STORE: Record<string, [string, string]> = {
  exact: ["bad", "Name in use"],
  similar: ["warn", "Similar names"],
  none: ["ok", "Nothing found"],
  error: ["unknown", "Could not check"],
};

function Ext({ href, children, title }: { href: string; children: React.ReactNode; title?: string }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" title={title}>
      {children}
    </a>
  );
}

export default function Detail({ data }: { data: FullCheck }) {
  const [more, setMore] = useState<Suggestion[] | null>(null);
  const [state, setState] = useState<"idle" | "loading" | "failed">("idle");

  async function suggest() {
    setState("loading");
    try {
      const res = await fetch(`/api/suggest?name=${encodeURIComponent(data.name)}`);
      if (!res.ok) throw new Error();
      setMore((await res.json()).suggestions);
      setState("idle");
    } catch {
      setState("failed");
    }
  }

  return (
    <>
      <section>
        <h3>Domains</h3>
        <div>
        <ul className="domains">
          {data.domains.map((d) => {
            const [kind, word] = DOMAIN[d.status];
            return (
              <li key={d.domain}>
                <Ext
                  href={d.status === "available" ? d.registerUrl! : `https://${d.domain}`}
                  title={d.registrar ? `${d.registrar}${d.expires ? `, expires ${d.expires}` : ""}` : undefined}
                >
                  {d.domain}
                </Ext>
                <span className={`st ${kind}`}>
                  {word}
                  {d.method === "dns" && d.status !== "unknown" ? " (DNS guess)" : ""}
                </span>
              </li>
            );
          })}
        </ul>
        {!more && (
          <button type="button" className="quiet" onClick={suggest} disabled={state === "loading"}>
            {state === "loading" ? "Looking…" : "Find another address for this name"}
          </button>
        )}
        {state === "failed" && <p className="alert">Could not look for addresses. Try again.</p>}
        {more && (
          <>
            <h4>Other addresses that look free</h4>
            {more.length === 0 ? (
              <p className="hint">None of the variants are free.</p>
            ) : (
              <ul className="links">
                {more.map((m) => (
                  <li key={m.domain}>
                    <Ext href={m.registerUrl!}>
                      {m.domain} <Arrow />
                    </Ext>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
        </div>
      </section>

      <section>
        <h3>App stores</h3>
        <div>
        <div className="stores">
          {data.stores.map((st) => (
            <div key={st.store}>
              <h4>
                {st.store === "app-store" ? "App Store" : "Google Play"}
                <span className={`st ${STORE[st.verdict][0]}`}>{STORE[st.verdict][1]}</span>
              </h4>
              <ul>
                {(st.verdict === "none" ? [] : st.hits.slice(0, 3)).map((h) => (
                  <li key={h.url}>
                    <Ext href={h.url}>{h.title}</Ext> <span>{h.developer}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        </div>
      </section>

      <section>
        <h3>Web</h3>
        <div>
        {data.web.totalResults !== undefined && (
          <p className="hint">
            About {data.web.totalResults.toLocaleString("en")} results for {data.web.query}
          </p>
        )}
        {data.web.hits.length > 0 && (
          <ul className="hits">
            {data.web.hits.map((h) => (
              <li key={h.url}>
                <Ext href={h.url}>{h.title}</Ext>
              </li>
            ))}
          </ul>
        )}
        {data.web.error && <p className="alert">{data.web.error}</p>}
        <ul className="links">
          {data.web.links.map((l) => (
            <li key={l.url}>
              <Ext href={l.url}>
                {l.label} <Arrow />
              </Ext>
            </li>
          ))}
        </ul>
        </div>
      </section>

      <section>
        <h3>Trademarks</h3>
        <div>
        <p className="hint">
          Read these yourself, classes {data.trademarks.classes.map((c) => c.n).join(", ")}, and look for names that only sound alike.
        </p>
        <ul className="links">
          {data.trademarks.links.map((l) => (
            <li key={l.id}>
              <Ext href={l.url} title={l.note}>
                {l.label} <Arrow />
              </Ext>
            </li>
          ))}
        </ul>
        </div>
      </section>
    </>
  );
}
