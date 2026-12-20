import { useState } from "react";
import {
  IconCheck,
  IconChevronDown,
  IconChevronUp,
  IconPencil,
  IconX,
} from "@tabler/icons-react";
import { fmt } from "../utils/finance";
import type { Entry, Section } from "../types";

type SortField = "description" | "kind" | "dueDay" | "category" | "value" | "paid";
type SortDir = "asc" | "desc";

function compareEntries(
  a: Entry,
  b: Entry,
  field: SortField,
  dir: SortDir,
): number {
  let cmp = 0;
  switch (field) {
    case "description":
    case "category":
      cmp = a[field].localeCompare(b[field]);
      break;
    case "kind":
      cmp = a.kind.localeCompare(b.kind);
      break;
    case "dueDay":
      cmp = (Number(a.dueDay) || 0) - (Number(b.dueDay) || 0);
      break;
    case "value":
      cmp = a.value - b.value;
      break;
    case "paid":
      cmp = Number(a.paid) - Number(b.paid);
      break;
  }
  return dir === "desc" ? -cmp : cmp;
}

function sortEntries(
  entries: Entry[],
  field: SortField,
  dir: SortDir,
): Entry[] {
  return [...entries].sort((a, b) => {
    const primary = compareEntries(a, b, field, dir);
    if (primary !== 0) return primary;
    if (field !== "kind") return a.kind.localeCompare(b.kind);
    return 0;
  });
}

function PaidButton({
  paid,
  overdue,
  onClick,
}: {
  paid: boolean;
  overdue: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="w-6 h-6 rounded-lg inline-flex items-center justify-center cursor-pointer transition-all duration-150 border"
      style={
        paid
          ? {
              background: "linear-gradient(180deg, rgba(204,251,241,0.9) 0%, rgba(153,246,228,0.65) 100%)",
              borderColor: "rgba(20,184,166,0.42)",
              color: "var(--color-income)",
              boxShadow: "0 1px 0 rgba(255,255,255,0.8) inset, 0 1px 4px rgba(20,184,166,0.15)",
            }
          : overdue
            ? {
                background: "linear-gradient(180deg, rgba(255,228,230,0.9) 0%, rgba(254,205,211,0.65) 100%)",
                borderColor: "rgba(244,63,94,0.42)",
                color: "var(--color-expense-mid)",
                boxShadow: "0 1px 0 rgba(255,255,255,0.8) inset, 0 1px 4px rgba(244,63,94,0.15)",
              }
            : {
                background: "linear-gradient(180deg, rgba(255,255,255,0.85) 0%, rgba(224,242,254,0.55) 100%)",
                borderColor: "rgba(14,165,233,0.2)",
                color: "var(--color-text-muted)",
                boxShadow: "0 1px 0 rgba(255,255,255,0.9) inset",
              }
      }
    >
      <IconCheck size={12} style={{ opacity: paid ? 1 : 0, transition: "opacity 0.15s" }} />
    </button>
  );
}

function KindBadge({ kind }: { kind: "PF" | "PJ" }) {
  const isPF = kind === "PF";
  return (
    <span
      className="text-xs font-semibold px-1.5 py-0.5 rounded-md"
      style={{
        background: isPF
          ? "linear-gradient(180deg, rgba(224,242,254,0.92) 0%, rgba(186,230,253,0.65) 100%)"
          : "linear-gradient(180deg, rgba(204,251,241,0.92) 0%, rgba(153,246,228,0.65) 100%)",
        border: `1px solid ${isPF ? "rgba(14,165,233,0.3)" : "rgba(20,184,166,0.3)"}`,
        color: isPF ? "var(--color-accent)" : "var(--color-income)",
        boxShadow: "0 1px 0 rgba(255,255,255,0.8) inset",
      }}
    >
      {kind}
    </span>
  );
}

function CategoryBadge({ category }: { category: string }) {
  return (
    <span
      className="text-xs px-2 py-0.5 rounded-md font-medium"
      style={{
        background: "linear-gradient(180deg, rgba(255,255,255,0.88) 0%, rgba(224,242,254,0.52) 100%)",
        border: "1px solid rgba(14,165,233,0.18)",
        color: "var(--color-text-secondary)",
        boxShadow: "0 1px 0 rgba(255,255,255,0.9) inset",
      }}
    >
      {category}
    </span>
  );
}

function ActionBtn({
  onClick,
  title,
  danger,
  children,
}: {
  onClick: () => void;
  title: string;
  danger?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      title={title}
      className="p-1.5 rounded-lg cursor-pointer transition-all duration-150 border"
      style={{
        background: danger
          ? "linear-gradient(180deg, rgba(255,228,230,0.85) 0%, rgba(255,205,210,0.55) 100%)"
          : "linear-gradient(180deg, rgba(224,242,254,0.85) 0%, rgba(186,230,253,0.55) 100%)",
        borderColor: danger ? "rgba(244,63,94,0.28)" : "rgba(14,165,233,0.28)",
        color: danger ? "var(--color-expense-mid)" : "var(--color-accent)",
        boxShadow: "0 1px 0 rgba(255,255,255,0.9) inset",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = danger
          ? "linear-gradient(180deg, rgba(255,228,230,1) 0%, rgba(254,205,211,0.88) 100%)"
          : "linear-gradient(180deg, rgba(224,242,254,1) 0%, rgba(186,230,253,0.88) 100%)";
        e.currentTarget.style.borderColor = danger ? "rgba(244,63,94,0.5)" : "rgba(14,165,233,0.5)";
        e.currentTarget.style.boxShadow = danger
          ? "0 1px 0 rgba(255,255,255,0.9) inset, 0 2px 8px rgba(244,63,94,0.2)"
          : "0 1px 0 rgba(255,255,255,0.9) inset, 0 2px 8px rgba(14,165,233,0.2)";
        e.currentTarget.style.transform = "translateY(-1px)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = danger
          ? "linear-gradient(180deg, rgba(255,228,230,0.85) 0%, rgba(255,205,210,0.55) 100%)"
          : "linear-gradient(180deg, rgba(224,242,254,0.85) 0%, rgba(186,230,253,0.55) 100%)";
        e.currentTarget.style.borderColor = danger ? "rgba(244,63,94,0.28)" : "rgba(14,165,233,0.28)";
        e.currentTarget.style.boxShadow = "0 1px 0 rgba(255,255,255,0.9) inset";
        e.currentTarget.style.transform = "";
      }}
    >
      {children}
    </button>
  );
}

interface Props {
  section: Section;
  entries: Entry[];
  year: number;
  month: number;
  onEdit: (e: Entry) => void;
  onDelete: (id: string) => void;
  onToggle: (id: string) => void;
}

export function TableBody({
  section,
  entries,
  year,
  month,
  onEdit,
  onDelete,
  onToggle,
}: Props) {
  const isIncome = section === "income";
  const [sortField, setSortField] = useState<SortField>("dueDay");
  const [sortDir, setSortDir] = useState<SortDir>("asc");

  function handleSort(field: SortField) {
    if (sortField === field) {
      if (sortDir === "asc") {
        setSortDir("desc");
      } else {
        setSortField("dueDay");
        setSortDir("asc");
      }
    } else {
      setSortField(field);
      setSortDir("asc");
    }
  }

  const rows = sortEntries(entries, sortField, sortDir);
  const today = new Date().getDate();
  const isCurrentMonth =
    new Date().getFullYear() === year && new Date().getMonth() + 1 === month;

  if (rows.length === 0)
    return (
      <div
        className="py-10 text-center text-sm font-medium"
        style={{ color: "var(--color-text-muted)" }}
      >
        No {isIncome ? "income" : "expenses"} yet.
      </div>
    );

  return (
    <>
      {/* Mobile cards */}
      <div className="md:hidden flex flex-col gap-2 p-2.5">
        {rows.map((e) => {
          const overdue =
            !isIncome &&
            isCurrentMonth &&
            !!e.dueDay &&
            Number(e.dueDay) < today;
          return (
            <div
              key={e.id}
              className="rounded-xl px-3.5 py-3 transition-all duration-150 relative overflow-hidden"
              style={{
                background: "rgba(255,255,255,0.72)",
                backdropFilter: "blur(18px)",
                WebkitBackdropFilter: "blur(18px)",
                border: "1px solid rgba(255,255,255,0.88)",
                boxShadow: isIncome
                  ? "var(--glass-shadow), 0 0 0 1px rgba(20,184,166,0.1) inset"
                  : "var(--glass-shadow), 0 0 0 1px rgba(244,63,94,0.08) inset",
              }}
            >
              <div
                className="absolute top-0 left-0 right-0 h-0.5 rounded-t-xl pointer-events-none"
                style={{ background: isIncome ? "rgba(20,184,166,0.55)" : "rgba(244,63,94,0.45)" }}
              />
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p
                    className="text-sm font-semibold truncate"
                    style={{ color: "var(--color-text-primary)" }}
                  >
                    {e.description}
                  </p>
                  {e.note && (
                    <p
                      className="text-xs truncate mt-0.5"
                      style={{ color: "var(--color-text-muted)" }}
                    >
                      {e.note}
                    </p>
                  )}
                </div>
                <PaidButton
                  paid={e.paid}
                  overdue={overdue}
                  onClick={() => onToggle(e.id)}
                />
              </div>

              <div className="flex items-center justify-between mt-2.5 gap-2">
                <div className="flex items-center gap-1.5 flex-wrap min-w-0">
                  <KindBadge kind={e.kind} />
                  {e.dueDay && (
                    <span
                      className="text-xs font-medium flex-shrink-0"
                      style={{ color: "var(--color-text-muted)" }}
                    >
                      Day {e.dueDay}
                    </span>
                  )}
                  <CategoryBadge category={e.category} />
                </div>
                <div className="flex items-center gap-0.5 flex-shrink-0">
                  <span
                    className="text-sm font-bold mr-1.5"
                    style={{
                      color: isIncome
                        ? "var(--color-income)"
                        : "var(--color-text-primary)",
                    }}
                  >
                    {fmt(e.value)}
                  </span>
                  <ActionBtn onClick={() => onEdit(e)} title="Edit">
                    <IconPencil size={14} />
                  </ActionBtn>
                  <ActionBtn
                    onClick={() => onDelete(e.id)}
                    title="Delete"
                    danger
                  >
                    <IconX size={14} />
                  </ActionBtn>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Desktop table */}
      <table className="hidden md:table w-full border-collapse table-fixed min-w-[520px]">
        <colgroup>
          <col className="w-[28%]" />
          <col className="w-[8%]" />
          <col className="w-[10%]" />
          <col className="w-[15%]" />
          <col className="w-[16%]" />
          <col className="w-[11%]" />
          <col className="w-[12%]" />
        </colgroup>
        <thead>
          <tr
            className="sticky top-0 z-10"
            style={{
              background: isIncome
                ? "linear-gradient(160deg, rgba(204,251,241,0.62) 0%, rgba(255,255,255,0.52) 100%)"
                : "linear-gradient(160deg, rgba(255,228,230,0.62) 0%, rgba(255,255,255,0.52) 100%)",
              backdropFilter: "blur(16px)",
              WebkitBackdropFilter: "blur(16px)",
              boxShadow: "0 1px 0 rgba(255,255,255,0.72)",
            }}
          >
            {(
              [
                { label: "Description", field: "description" as SortField },
                { label: "Type", field: "kind" as SortField },
                {
                  label: isIncome ? "Date" : "Due",
                  field: "dueDay" as SortField,
                },
                { label: "Category", field: "category" as SortField },
                { label: "Value", field: "value" as SortField },
                {
                  label: isIncome ? "Received" : "Paid",
                  field: "paid" as SortField,
                },
                { label: "", field: null },
              ] as const
            ).map((h, i) => (
              <th
                key={i}
                className={`px-3 py-2.5 font-semibold text-[11px] uppercase tracking-wider ${i >= 4 ? "text-right" : "text-left"} ${h.field ? "cursor-pointer select-none" : ""}`}
                style={{ color: "var(--color-text-secondary)" }}
                onClick={h.field ? () => handleSort(h.field!) : undefined}
                onMouseEnter={(e) => {
                  if (h.field)
                    (e.currentTarget as HTMLElement).style.color =
                      "var(--color-accent)";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.color =
                    "var(--color-text-secondary)";
                }}
              >
                <span
                  className={`inline-flex items-center gap-0.5 ${i >= 4 ? "justify-end" : ""}`}
                >
                  {h.label}
                  {h.field &&
                    sortField === h.field &&
                    (sortDir === "asc" ? (
                      <IconChevronUp size={11} />
                    ) : (
                      <IconChevronDown size={11} />
                    ))}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((e) => {
            const overdue =
              !isIncome &&
              isCurrentMonth &&
              !!e.dueDay &&
              Number(e.dueDay) < today;
            return (
              <tr
                key={e.id}
                className="group transition-colors border-b"
                style={{ borderBottomColor: "var(--glass-border-subtle)" }}
                onMouseEnter={(el) => {
                  el.currentTarget.style.background = "var(--glass-bg)";
                }}
                onMouseLeave={(el) => {
                  el.currentTarget.style.background = "transparent";
                }}
              >
                <td className="px-3 py-2.5">
                  <p
                    className="text-sm font-semibold truncate"
                    style={{ color: "var(--color-text-primary)" }}
                  >
                    {e.description}
                  </p>
                  {e.note && (
                    <p
                      className="text-xs truncate"
                      style={{ color: "var(--color-text-muted)" }}
                    >
                      {e.note}
                    </p>
                  )}
                </td>
                <td className="px-3 py-2.5">
                  <KindBadge kind={e.kind} />
                </td>
                <td
                  className="px-3 py-2.5 text-sm"
                  style={{ color: "var(--color-text-secondary)" }}
                >
                  {e.dueDay ? `Day ${e.dueDay}` : "—"}
                </td>
                <td className="px-3 py-2.5">
                  <CategoryBadge category={e.category} />
                </td>
                <td className="px-3 py-2.5 text-right text-sm font-bold">
                  <span
                    style={{
                      color: isIncome
                        ? "var(--color-income)"
                        : "var(--color-text-primary)",
                    }}
                  >
                    {fmt(e.value)}
                  </span>
                </td>
                <td className="px-3 py-2.5 text-right">
                  <PaidButton
                    paid={e.paid}
                    overdue={overdue}
                    onClick={() => onToggle(e.id)}
                  />
                </td>
                <td className="px-2 py-2.5 text-right">
                  <div className="flex items-center gap-0.5 justify-end">
                    <ActionBtn onClick={() => onEdit(e)} title="Edit">
                      <IconPencil size={15} />
                    </ActionBtn>
                    <ActionBtn
                      onClick={() => onDelete(e.id)}
                      title="Delete"
                      danger
                    >
                      <IconX size={15} />
                    </ActionBtn>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </>
  );
}
