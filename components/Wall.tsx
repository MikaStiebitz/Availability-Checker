import type { Cut, Scrap } from "@/lib/studio";
import { LENSES } from "@/lib/naming";
import { norm } from "@/lib/util";

export interface Room {
  lens: string;
  scraps: Scrap[];
}

/** The studio's wall: everything that was thought of, with the editor's strikes on it. */
export default function Wall({ rooms, cut, kept }: { rooms: Room[]; cut: Cut[]; kept: string[] }) {
  const struck = new Map(cut.map((c) => [norm(c.name), c.why]));
  const used = new Set(kept.map(norm));
  return (
    <div className="wall">
      {LENSES.map((lens) => {
        const room = rooms.find((r) => r.lens === lens.id);
        return (
          <section key={lens.id} aria-label={lens.label}>
            <h3>{lens.label}</h3>
            {room ? (
              <ul>
                {room.scraps.map((s, i) => {
                  const why = struck.get(norm(s.name));
                  const state = used.has(norm(s.name)) ? "kept" : why ? "struck" : undefined;
                  return (
                    <li key={`${s.name}-${i}`} className={state}>
                      {state === "struck" ? <s>{s.name}</s> : <b>{s.name}</b>}
                      <small>{why ? `Cut: ${why}` : s.chain}</small>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="hint">thinking…</p>
            )}
          </section>
        );
      })}
    </div>
  );
}
