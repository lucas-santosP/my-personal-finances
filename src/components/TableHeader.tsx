import { IconPlus } from "@tabler/icons-react";
import { fmt } from "../utils/finance";
import { Button } from "./Button";
import type { Entry, Section } from "../types";

interface Props {
  section: Section;
  entries: Entry[];
  onAdd: () => void;
}

export function TableHeader({ section, entries, onAdd }: Props) {
  const isIncome = section === "income";
  const total = entries.reduce((s, e) => s + Number(e.value || 0), 0);
  const color = isIncome ? "var(--color-income)" : "var(--color-expense)";
  const colorLight = isIncome
    ? "var(--color-income-light)"
    : "var(--color-expense-light)";

  return (
    <div
      className="flex items-center justify-between px-4 py-3 flex-shrink-0 relative overflow-hidden glass-gloss"
      style={{
        borderBottom: "1px solid rgba(255,255,255,0.72)",
        background: isIncome ? "rgba(204,251,241,0.52)" : "rgba(255,228,230,0.52)",
      }}
    >
      <div className="flex items-center gap-2.5">
        <span
          className="text-xs font-semibold px-2.5 py-0.5 rounded-full"
          style={{
            background: isIncome
              ? "linear-gradient(180deg, rgba(204,251,241,0.9) 0%, rgba(153,246,228,0.65) 100%)"
              : "linear-gradient(180deg, rgba(255,228,230,0.9) 0%, rgba(254,205,211,0.65) 100%)",
            border: `1px solid ${isIncome ? "rgba(20,184,166,0.35)" : "rgba(244,63,94,0.3)"}`,
            boxShadow: "0 1px 0 rgba(255,255,255,0.8) inset",
            color,
          }}
        >
          {isIncome ? "income" : "expenses"}
        </span>
        <span
          className="text-xs font-medium"
          style={{ color: "var(--color-text-secondary)" }}
        >
          {entries.length} {entries.length === 1 ? "entry" : "entries"}
        </span>
      </div>
      <div className="flex items-center gap-3">
        <span className="text-sm font-bold" style={{ color }}>
          {isIncome ? "+ " : "− "}
          {fmt(total)}
        </span>
        <Button size="sm" onClick={onAdd}>
          <IconPlus size={12} />
          Add
        </Button>
      </div>
    </div>
  );
}
