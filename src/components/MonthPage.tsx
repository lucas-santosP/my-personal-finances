import { useRef, useState } from "react";
import type { CSSProperties } from "react";
import { motion, AnimatePresence } from "motion/react";
import { IconCopy, IconMenu2, IconTrash } from "@tabler/icons-react";
import { MONTHS } from "../constants";
import { calcMonth, emptyMonth, fmt, mkId, monthKey } from "../utils/finance";
import { saveMonth, deleteMonthDoc } from "../utils/storage";
import { EntryModal } from "./EntryModal";
import { TableHeader } from "./TableHeader";
import { TableBody } from "./TableBody";
import { Button } from "./Button";
import { SplitHandle } from "./SplitHandle";
import { ScrollArea } from "./ScrollArea";
import { useSplitRatio } from "../hooks/useSplitRatio";
import { useElementWidth } from "../hooks/useElementWidth";
import type { Entry, MonthData, MonthsMap, Section, View } from "../types";

interface ModalState {
  open: boolean;
  section: Section;
  entry: Entry | null;
}

interface Props {
  uid: string;
  year: number;
  month: number;
  months: MonthsMap;
  setMonths: (updater: (prev: MonthsMap) => MonthsMap) => void;
  setView: (v: View) => void;
  onOpenSidebar: () => void;
}

const COLUMN_SPLIT = { storageKey: "month-split-ratio", fallback: 0.35, min: 0.15, max: 0.8 };
const ROW_SPLIT = { storageKey: "month-split-ratio-row", fallback: 0.5, min: 0.3, max: 0.7 };
const SIDE_BY_SIDE_MIN_WIDTH = 1800;

function MiniModal({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 flex items-center justify-center z-50 p-5"
        style={{
          backdropFilter: "blur(6px)",
          WebkitBackdropFilter: "blur(6px)",
          background: "rgba(12, 26, 46, 0.2)",
        }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.18 }}
        onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      >
        <motion.div
          className="glass-strong rounded-2xl max-w-sm w-full p-5"
          style={{ boxShadow: "var(--glass-shadow-lg)" }}
          initial={{ opacity: 0, scale: 0.94, y: 16 }}
          animate={{
            opacity: 1,
            scale: 1,
            y: 0,
            transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] },
          }}
          exit={{
            opacity: 0,
            scale: 0.96,
            y: 8,
            transition: { duration: 0.15, ease: "easeIn" },
          }}
        >
          {children}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

interface StatCardProps {
  children: React.ReactNode;
  light: string;
  glow: string;
  className?: string;
}

function StatCard({ children, light, glow, className = "" }: StatCardProps) {
  return (
    <div
      className={`glass-gloss rounded-xl px-3.5 py-3 overflow-hidden relative ${className}`}
      style={{
        background: `linear-gradient(160deg, ${light} 0%, rgba(255,255,255,0.62) 100%)`,
        backdropFilter: "blur(18px)",
        WebkitBackdropFilter: "blur(18px)",
        border: "1px solid rgba(255,255,255,0.88)",
        boxShadow: `0 3px 14px ${glow}, 0 1px 3px rgba(12,26,46,0.06), 0 1px 0 rgba(255,255,255,0.95) inset`,
      }}
    >
      {children}
    </div>
  );
}

export function MonthPage({ uid, year, month, months, setMonths, setView, onOpenSidebar }: Props) {
  const data = months[monthKey(year, month)] ?? emptyMonth();
  const { totalIncome, totalExpenses, balance, unpaid, pct } = calcMonth(data);
  const [modal, setModal] = useState<ModalState>({
    open: false,
    section: "income",
    entry: null,
  });
  const [confirmDel, setConfirmDel] = useState(false);
  const tablesRef = useRef<HTMLDivElement>(null);
  const columnSplit = useSplitRatio(COLUMN_SPLIT.storageKey, COLUMN_SPLIT.fallback, COLUMN_SPLIT.min, COLUMN_SPLIT.max);
  const rowSplit = useSplitRatio(ROW_SPLIT.storageKey, ROW_SPLIT.fallback, ROW_SPLIT.min, ROW_SPLIT.max);
  const tablesWidth = useElementWidth(tablesRef);
  const sideBySide = tablesWidth >= SIDE_BY_SIDE_MIN_WIDTH;
  const split = sideBySide ? rowSplit : columnSplit;
  const splitBounds = sideBySide ? ROW_SPLIT : COLUMN_SPLIT;
  const [showCopy, setShowCopy] = useState(false);
  const [copyTarget, setCopyTarget] = useState({
    year: month === 12 ? year + 1 : year,
    month: month === 12 ? 1 : month + 1,
  });
  const copyTargetKey = monthKey(Number(copyTarget.year), Number(copyTarget.month));
  const copyTargetData = months[copyTargetKey];
  const copyTargetCount = copyTargetData ? copyTargetData.income.length + copyTargetData.expenses.length : 0;
  const copyIsSameMonth = Number(copyTarget.year) === year && Number(copyTarget.month) === month;
  const copyWillReplace = !copyIsSameMonth && copyTargetCount > 0;

  const updateData = (fn: (d: MonthData) => MonthData) => {
    setMonths((prev) => {
      const key = monthKey(year, month);
      const newData = fn(prev[key] ?? emptyMonth());
      saveMonth(uid, key, newData);
      return { ...prev, [key]: newData };
    });
  };

  const addEntry = (section: Section, entry: Omit<Entry, "id">) =>
    updateData((d) => ({
      ...d,
      [section]: [...d[section], { ...entry, id: mkId() }],
    }));
  const updateEntry = (section: Section, updated: Entry) =>
    updateData((d) => ({
      ...d,
      [section]: d[section].map((e) => (e.id === updated.id ? updated : e)),
    }));
  const deleteEntry = (section: Section, id: string) =>
    updateData((d) => ({
      ...d,
      [section]: d[section].filter((e) => e.id !== id),
    }));
  const togglePaid = (section: Section, id: string) =>
    updateData((d) => ({
      ...d,
      [section]: d[section].map((e) => (e.id === id ? { ...e, paid: !e.paid } : e)),
    }));

  const handleSave = (entry: Omit<Entry, "id"> & { id?: string }) => {
    if (modal.entry) updateEntry(modal.section, entry as Entry);
    else addEntry(modal.section, entry);
    setModal({ open: false, section: "income", entry: null });
  };

  const handleDeleteMonth = () => {
    const key = monthKey(year, month);
    setMonths((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
    deleteMonthDoc(uid, key);
    setView({ page: "dashboard" });
  };

  const handleCopy = () => {
    if (copyIsSameMonth) {
      return;
    }
    const remap = (entries: Entry[]) => entries.map((e) => ({ ...e, id: mkId(), paid: false }));
    const key = monthKey(Number(copyTarget.year), Number(copyTarget.month));
    const newData = {
      income: remap(data.income),
      expenses: remap(data.expenses),
    };
    setMonths((prev) => ({ ...prev, [key]: newData }));
    saveMonth(uid, key, newData);
    setView({
      page: "month",
      year: Number(copyTarget.year),
      month: Number(copyTarget.month),
    });
    setShowCopy(false);
  };

  const allPaid = data.expenses.length > 0 && data.expenses.every((e) => e.paid);
  const totalEntries = data.income.length + data.expenses.length;

  const statCards = [
    {
      label: "Balance",
      value: balance,
      color: balance >= 0 ? "var(--color-income)" : "var(--color-expense)",
      light: balance >= 0 ? "var(--color-income-light)" : "var(--color-expense-light)",
      glow: balance >= 0 ? "rgba(20,184,166,0.22)" : "rgba(244,63,94,0.22)",
    },
    {
      label: "Unpaid",
      value: unpaid,
      color: unpaid > 0 ? "var(--color-pending)" : "var(--color-text-muted)",
      light: unpaid > 0 ? "var(--color-pending-light)" : "var(--glass-bg)",
      glow: unpaid > 0 ? "rgba(146,64,14,0.15)" : "rgba(12,26,46,0.05)",
    },
  ];

  const hasIncome = totalIncome > 0;
  const pctColor = !hasIncome
    ? "var(--color-text-muted)"
    : pct > 90
      ? "var(--color-expense)"
      : pct > 70
        ? "var(--color-pending)"
        : "var(--color-income)";
  const pctLight = !hasIncome
    ? "var(--glass-bg)"
    : pct > 90
      ? "var(--color-expense-light)"
      : pct > 70
        ? "var(--color-pending-light)"
        : "var(--color-income-light)";

  return (
    <div className="flex flex-col h-auto overflow-y-auto md:h-full md:overflow-hidden">
      {/* Header */}
      <div className="flex-shrink-0">
        <div className="flex items-center justify-between px-4 md:px-6 pt-5 pb-4 gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <button
              onClick={onOpenSidebar}
              className="md:hidden flex-shrink-0 p-1.5 -ml-1 rounded-xl border-none bg-transparent cursor-pointer transition-colors"
              style={{ color: "var(--color-text-muted)" }}
              onMouseEnter={(e) => (e.currentTarget.style.color = "var(--color-accent)")}
              onMouseLeave={(e) => (e.currentTarget.style.color = "var(--color-text-muted)")}
            >
              <IconMenu2 size={20} />
            </button>
            <div className="min-w-0 glass px-4 py-2 rounded-xl">
              <h1 className="text-xl font-bold truncate" style={{ color: "var(--color-text-primary)" }}>
                {MONTHS[month - 1]} {year}
              </h1>
              <p className="text-xs mt-0.5 font-medium" style={{ color: "var(--color-text-muted)" }}>
                {allPaid ? "All paid · " : unpaid > 0 ? `${unpaid.toLocaleString("en-US", { style: "currency", currency: "USD" })} unpaid · ` : ""}
                {totalEntries} {totalEntries === 1 ? "entry" : "entries"}
              </p>
            </div>
          </div>
          <div className="flex gap-2 flex-shrink-0">
            <Button size="sm" onClick={() => setShowCopy(true)}>
              <IconCopy size={13} />
              <span className="hidden sm:inline">Copy to month</span>
            </Button>
            <Button size="sm" variant="danger" onClick={() => setConfirmDel(true)}>
              <IconTrash size={13} />
              <span className="hidden sm:inline">Delete month</span>
            </Button>
          </div>
        </div>

        {/* Stat strip */}
        <div className="grid grid-cols-2 md:grid-cols-[minmax(10rem,14rem)_minmax(10rem,14rem)_1fr] gap-2.5 px-4 md:px-6 py-3">
          {statCards.map((s) => (
            <StatCard key={s.label} light={s.light} glow={s.glow}>
              <p className="text-[11px] font-medium mb-1" style={{ color: "var(--color-text-secondary)" }}>
                {s.label}
              </p>
              <p className="text-sm font-bold" style={{ color: s.color }}>
                {s.value.toLocaleString("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2 })}
              </p>
            </StatCard>
          ))}
          <StatCard className="col-span-2 md:col-span-1" light={pctLight} glow="rgba(12,26,46,0.06)">
            <div className="flex justify-between items-center mb-1">
              <p className="text-[11px] font-medium" style={{ color: "var(--color-text-secondary)" }}>
                Spending rate
              </p>
              <p className="text-sm font-bold" style={{ color: pctColor }}>
                {hasIncome ? `${pct}%` : "—"}
              </p>
            </div>
            <div className="h-1.5 mt-2 rounded-full overflow-hidden" style={{ background: "var(--glass-bg-input)" }}>
              <div
                className="h-full rounded-full transition-all"
                style={{
                  width: hasIncome ? `${Math.min(pct, 100)}%` : "0%",
                  background: pctColor,
                  opacity: 0.75,
                }}
              />
            </div>
          </StatCard>
        </div>
      </div>

      <div className="flex flex-col gap-3 p-4 bg-transparent md:flex-1 md:min-h-0 md:px-6 md:pb-0 md:overflow-hidden">
        <div
          ref={tablesRef}
          className={sideBySide ? "flex flex-row gap-1.5 flex-1 min-h-0" : "flex flex-col gap-3 md:gap-1.5 md:flex-1 md:min-h-0"}
          style={{ "--income-ratio": `${split.ratio * 100}%` } as CSSProperties}
        >
          {/* Income table */}
          <div className="flex flex-col md:min-h-0 md:min-w-0 md:flex-shrink-0 md:basis-[var(--income-ratio)] glass rounded-2xl overflow-hidden">
            <TableHeader section="income" entries={data.income} onAdd={() => setModal({ open: true, section: "income", entry: null })} />
            <ScrollArea axis="both" className="md:flex-1 md:min-h-0">
              <TableBody
                section="income"
                entries={data.income}
                year={year}
                month={month}
                onEdit={(e) => setModal({ open: true, section: "income", entry: e })}
                onDelete={(id) => deleteEntry("income", id)}
                onToggle={(id) => togglePaid("income", id)}
              />
            </ScrollArea>
            <div
              className="px-4 py-2.5 flex items-center justify-between flex-shrink-0"
              style={{
                borderTop: "1px solid var(--glass-border)",
                background: "linear-gradient(135deg, rgba(20,184,166,0.1) 0%, rgba(20,184,166,0.04) 100%)",
              }}
            >
              <span className="text-xs font-semibold" style={{ color: "var(--color-text-muted)" }}>
                Total income
              </span>
              <span className="text-sm font-bold" style={{ color: "var(--color-income)" }}>
                {fmt(totalIncome)}
              </span>
            </div>
          </div>

          <SplitHandle
            containerRef={tablesRef}
            direction={sideBySide ? "row" : "column"}
            ratio={split.ratio}
            min={splitBounds.min}
            max={splitBounds.max}
            onChange={split.setRatio}
            onCommit={split.commit}
            onReset={split.reset}
          />

          {/* Expenses table */}
          <div className="flex flex-col md:min-h-0 md:min-w-0 md:flex-1 md:basis-0 glass rounded-2xl overflow-hidden">
            <TableHeader section="expenses" entries={data.expenses} onAdd={() => setModal({ open: true, section: "expenses", entry: null })} />
            <ScrollArea axis="both" className="md:flex-1 md:min-h-0">
              <TableBody
                section="expenses"
                entries={data.expenses}
                year={year}
                month={month}
                onEdit={(e) => setModal({ open: true, section: "expenses", entry: e })}
                onDelete={(id) => deleteEntry("expenses", id)}
                onToggle={(id) => togglePaid("expenses", id)}
              />
            </ScrollArea>
            <div
              className="px-4 py-2.5 flex items-center justify-between flex-shrink-0"
              style={{
                borderTop: "1px solid var(--glass-border)",
                background: "linear-gradient(135deg, rgba(244,63,94,0.1) 0%, rgba(244,63,94,0.04) 100%)",
              }}
            >
              <span className="text-xs font-semibold" style={{ color: "var(--color-text-muted)" }}>
                Total expenses
              </span>
              <span className="text-sm font-bold" style={{ color: "var(--color-expense)" }}>
                {fmt(totalExpenses)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Entry modal */}
      <AnimatePresence>
        {modal.open && (
          <EntryModal
            key="entry-modal"
            section={modal.section}
            entry={modal.entry}
            onSave={handleSave}
            onClose={() => setModal({ open: false, section: "income", entry: null })}
            year={year}
            month={month}
          />
        )}
      </AnimatePresence>

      {/* Confirm delete modal */}
      {confirmDel && (
        <MiniModal onClose={() => setConfirmDel(false)}>
          <p className="text-sm font-bold mb-1" style={{ color: "var(--color-text-primary)" }}>
            Delete {MONTHS[month - 1]}?
          </p>
          <p className="text-sm mb-4" style={{ color: "var(--color-text-secondary)" }}>
            All entries will be permanently removed.
          </p>
          <div className="flex justify-end gap-2">
            <Button onClick={() => setConfirmDel(false)}>Cancel</Button>
            <Button variant="danger" onClick={handleDeleteMonth}>
              Delete
            </Button>
          </div>
        </MiniModal>
      )}

      {/* Copy modal */}
      {showCopy && (
        <MiniModal onClose={() => setShowCopy(false)}>
          <p className="text-sm font-bold mb-1" style={{ color: "var(--color-text-primary)" }}>
            Copy to another month
          </p>
          <p className="text-sm mb-4" style={{ color: "var(--color-text-secondary)" }}>
            All entries copied. Status resets to unpaid.
          </p>
          <div className="grid grid-cols-2 gap-3 mb-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-semibold uppercase tracking-widest" style={{ color: "var(--color-text-muted)" }}>
                Year
              </label>
              <input
                type="number"
                value={copyTarget.year}
                onChange={(e) =>
                  setCopyTarget((t) => ({
                    ...t,
                    year: Number(e.target.value),
                  }))
                }
                className="input-aero"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-semibold uppercase tracking-widest" style={{ color: "var(--color-text-muted)" }}>
                Month
              </label>
              <select
                value={copyTarget.month}
                onChange={(e) =>
                  setCopyTarget((t) => ({
                    ...t,
                    month: Number(e.target.value),
                  }))
                }
                className="input-aero"
              >
                {MONTHS.map((n, i) => (
                  <option key={i} value={i + 1}>
                    {n}
                  </option>
                ))}
              </select>
            </div>
          </div>
          {copyIsSameMonth && (
            <p
              className="text-xs font-medium rounded-lg px-3 py-2 mb-4"
              style={{ background: "var(--glass-bg-input)", color: "var(--color-text-secondary)" }}
            >
              This is the current month. Choose another one.
            </p>
          )}
          {copyWillReplace && (
            <p
              className="text-xs font-medium rounded-lg px-3 py-2 mb-4"
              style={{ background: "var(--color-pending-light)", color: "var(--color-pending)" }}
            >
              {MONTHS[Number(copyTarget.month) - 1]} {copyTarget.year} already has {copyTargetCount} {copyTargetCount === 1 ? "entry" : "entries"}.
              Copying will replace them.
            </p>
          )}
          <div className="flex justify-end gap-2">
            <Button onClick={() => setShowCopy(false)}>Cancel</Button>
            <Button variant={copyWillReplace ? "danger" : "primary"} disabled={copyIsSameMonth} onClick={handleCopy}>
              {copyWillReplace ? "Replace" : "Copy"}
            </Button>
          </div>
        </MiniModal>
      )}
    </div>
  );
}
