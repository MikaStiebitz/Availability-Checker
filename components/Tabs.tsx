"use client";

/** Tab list with arrow-key movement; the caller renders the panel with id `${id}-panel`. */
export default function Tabs({
  id,
  label,
  items,
  active,
  onChange,
}: {
  id: string;
  label: string;
  items: { id: string; label: string }[];
  active: string;
  onChange: (next: string) => void;
}) {
  function onKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const i = (items.findIndex((t) => t.id === active) + step + items.length) % items.length;
    onChange(items[i].id);
    e.currentTarget.querySelectorAll<HTMLButtonElement>("button")[i]?.focus();
  }

  return (
    <div className="tabs" role="tablist" aria-label={label} onKeyDown={onKeyDown}>
      {items.map((t) => (
        <button
          key={t.id}
          type="button"
          role="tab"
          id={`${id}-${t.id}`}
          aria-selected={t.id === active}
          aria-controls={`${id}-panel`}
          tabIndex={t.id === active ? 0 : -1}
          onClick={() => onChange(t.id)}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}
