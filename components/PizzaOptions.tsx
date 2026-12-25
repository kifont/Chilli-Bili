import type { ToppingGroup, Variant } from "@/lib/menu";

type SizeToggleProps = {
  label: string;
  sizes: Pick<Variant, "id" | "label">[];
  value: string;
  onChange: (id: string) => void;
  /** Для чорного блоку конструктора. */
  dark?: boolean;
};

export function SizeToggle({ label, sizes, value, onChange, dark = false }: SizeToggleProps) {
  const pressed = dark ? "bg-white text-ink" : "bg-ink text-white";
  return (
    <div role="group" aria-label={label} className="flex gap-2">
      {sizes.map((s) => (
        <button
          key={s.id}
          type="button"
          aria-pressed={value === s.id}
          onClick={() => onChange(s.id)}
          className={`press min-h-12 rounded-full border-3 px-5 font-semibold ${dark ? "border-white outline-white" : "border-ink"} ${value === s.id ? pressed : ""}`}
        >
          {s.label}
        </button>
      ))}
    </div>
  );
}

type ToppingChipsProps = { groups: ToppingGroup[]; selected: string[]; onChange: (ids: string[]) => void; dark?: boolean };

export function ToppingChips({ groups, selected, onChange, dark = false }: ToppingChipsProps) {
  const toggle = (id: string) => onChange(selected.includes(id) ? selected.filter((t) => t !== id) : [...selected, id]);
  return (
    <div className="flex flex-col gap-5">
      {groups.map((group) => (
        <div key={group.label} role="group" aria-label={group.label}>
          <p aria-hidden className={`mb-2 font-medium ${dark ? "text-[#e9dfd3]" : "text-cocoa"}`}>{group.label}</p>
          <div className="flex flex-wrap gap-2.5">
            {group.items.map((t) => {
              const on = selected.includes(t.id);
              const colors = dark ? (on ? "border-sun" : "border-[#8a8178]") : on ? "border-ink" : "border-ink/35";
              return (
                <button
                  key={t.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggle(t.id)}
                  className={`press min-h-12 rounded-full border-2 px-5 font-medium tabular-nums ${colors} ${on ? "bg-sun text-ink" : ""} ${dark ? "outline-white" : ""}`}
                >
                  {t.name} +{t.price}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
