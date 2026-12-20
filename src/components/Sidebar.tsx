import { useState } from "react";
import type { CSSProperties } from "react";
import { IconChevronLeft, IconChevronRight, IconDownload, IconInfoCircle, IconLayoutDashboard, IconLogout, IconUpload } from "@tabler/icons-react";
import { Button } from "./Button";
import { LogoMark } from "./LogoMark";
import { MONTHS } from "../constants";
import { calcMonth, getMonthsForYear, monthKey } from "../utils/finance";
import { exportJSON, importJSON } from "../utils/io";
import { useAuth } from "../contexts/AuthContext";
import type { MonthsMap, View } from "../types";
import { ScrollArea } from "./ScrollArea";
import { NewMonthPicker } from "./NewMonthPicker";
import { AboutModal } from "./AboutModal";

interface Props {
  months: MonthsMap;
  setMonths: (data: MonthsMap) => void;
  view: View;
  setView: (v: View) => void;
  viewYear: number;
  setViewYear: (fn: (y: number) => number) => void;
  onAddMonth: (year: number, month: number) => void;
  onReplaceAll: (data: MonthsMap) => Promise<void>;
  isOpen: boolean;
  onClose: () => void;
}

export function Sidebar({ months, setMonths, view, setView, viewYear, setViewYear, onAddMonth, onReplaceAll, isOpen, onClose }: Props) {
  const { user, logout } = useAuth();
  const [showAbout, setShowAbout] = useState(false);
  const monthsInYear = getMonthsForYear(months, viewYear);

  const navigate = (v: View) => {
    setView(v);
    onClose();
  };

  const dotStyle = (y: number, m: number): CSSProperties => {
    const d = months[monthKey(y, m)];
    if (!d) return { background: "var(--color-text-muted)", opacity: 0.35 };
    const { balance } = calcMonth(d);
    return balance > 0
      ? { background: "var(--color-income-mid)" }
      : balance < 0
        ? { background: "var(--color-expense-mid)" }
        : { background: "var(--color-text-muted)", opacity: 0.35 };
  };

  const pendingCount = (y: number, m: number) => {
    const d = months[monthKey(y, m)];
    if (!d) return 0;
    return d.expenses.filter((e) => !e.paid).length + d.income.filter((e) => !e.paid).length;
  };

  function handlePickMonth(month: number) {
    onAddMonth(viewYear, month);
    navigate({ page: "month", year: viewYear, month });
  }

  const avatarLetter = user?.displayName?.[0] ?? user?.email?.[0] ?? "?";

  return (
    <aside
      className={[
        "fixed inset-y-0 left-0 z-40 flex flex-col overflow-hidden w-72",
        "glass-sidebar",
        "transition-transform duration-200 ease-in-out",
        isOpen ? "translate-x-0" : "-translate-x-full",
        "md:relative md:inset-auto md:translate-x-0 md:z-auto md:flex-shrink-0 md:rounded-2xl",
      ].join(" ")}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 px-4 py-4" style={{ borderBottom: "1px solid var(--glass-border)" }}>
        <div className="flex items-center gap-2.5 min-w-0">
          <LogoMark size={32} className="flex-shrink-0" />
          <p className="text-sm font-bold tracking-tight whitespace-nowrap" style={{ color: "var(--color-text-primary)" }}>
            My Finances
          </p>
        </div>

        <div className="flex items-center gap-0.5 flex-shrink-0">
          <button
            onClick={() => setViewYear((y) => y - 1)}
            className="p-1 rounded-lg bg-transparent border-none cursor-pointer transition-colors"
            style={{ color: "var(--color-text-muted)" }}
            onMouseEnter={(e) => (e.currentTarget.style.color = "var(--color-accent)")}
            onMouseLeave={(e) => (e.currentTarget.style.color = "var(--color-text-muted)")}
          >
            <IconChevronLeft size={15} />
          </button>
          <span className="text-xs font-semibold text-center min-w-8" style={{ color: "var(--color-text-secondary)" }}>
            {viewYear}
          </span>
          <button
            onClick={() => setViewYear((y) => y + 1)}
            className="p-1 rounded-lg bg-transparent border-none cursor-pointer transition-colors"
            style={{ color: "var(--color-text-muted)" }}
            onMouseEnter={(e) => (e.currentTarget.style.color = "var(--color-accent)")}
            onMouseLeave={(e) => (e.currentTarget.style.color = "var(--color-text-muted)")}
          >
            <IconChevronRight size={15} />
          </button>
        </div>
      </div>

      {/* Dashboard nav */}
      <div className="px-2.5 pt-3 pb-1">
        <button
          onClick={() => navigate({ page: "dashboard" })}
          className="flex items-center gap-2.5 w-full px-3 py-2.5 rounded-xl text-sm text-left border-none cursor-pointer transition-all duration-150"
          style={
            view.page === "dashboard"
              ? {
                  background: "var(--glass-bg-strong)",
                  backdropFilter: "blur(12px)",
                  WebkitBackdropFilter: "blur(12px)",
                  border: "1px solid var(--glass-border)",
                  boxShadow: "var(--glass-shadow)",
                  color: "var(--color-accent)",
                  fontWeight: 600,
                }
              : {
                  background: "transparent",
                  border: "1px solid transparent",
                  color: "var(--color-text-muted)",
                }
          }
          onMouseEnter={(e) => {
            if (view.page !== "dashboard") {
              e.currentTarget.style.background = "var(--glass-bg)";
              e.currentTarget.style.border = "1px solid var(--glass-border-subtle)";
              e.currentTarget.style.color = "var(--color-text-secondary)";
            }
          }}
          onMouseLeave={(e) => {
            if (view.page !== "dashboard") {
              e.currentTarget.style.background = "transparent";
              e.currentTarget.style.border = "1px solid transparent";
              e.currentTarget.style.color = "var(--color-text-muted)";
            }
          }}
        >
          <IconLayoutDashboard size={16} />
          Dashboard
        </button>
      </div>

      {/* Months section label */}
      <p className="px-5 pt-4 pb-1.5 text-[10px] font-semibold uppercase tracking-widest" style={{ color: "var(--color-text-muted)" }}>
        Months
      </p>

      {/* Month list */}
      <ScrollArea className="flex-1 min-h-0">
        <div className="pb-2 px-2.5">
          {monthsInYear.length === 0 && (
            <p className="px-3 py-3 text-xs" style={{ color: "var(--color-text-muted)" }}>
              No months in {viewYear} yet. Use <span className="font-semibold">New month</span> to start it.
            </p>
          )}
          {monthsInYear.map((m) => {
            const active = view.page === "month" && view.year === viewYear && view.month === m;
            return (
              <button
                key={m}
                onClick={() => navigate({ page: "month", year: viewYear, month: m })}
                className="flex items-center justify-between w-full px-3 py-2.5 rounded-xl text-sm text-left border-none cursor-pointer transition-all duration-150 mb-0.5"
                style={
                  active
                    ? {
                        background: "var(--glass-bg-strong)",
                        backdropFilter: "blur(12px)",
                        WebkitBackdropFilter: "blur(12px)",
                        border: "1px solid var(--glass-border)",
                        boxShadow: "var(--glass-shadow)",
                        color: "var(--color-accent)",
                        fontWeight: 600,
                      }
                    : {
                        background: "transparent",
                        border: "1px solid transparent",
                        color: "var(--color-text-muted)",
                      }
                }
                onMouseEnter={(e) => {
                  if (!active) {
                    e.currentTarget.style.background = "var(--glass-bg)";
                    e.currentTarget.style.border = "1px solid var(--glass-border-subtle)";
                    e.currentTarget.style.color = "var(--color-text-secondary)";
                  }
                }}
                onMouseLeave={(e) => {
                  if (!active) {
                    e.currentTarget.style.background = "transparent";
                    e.currentTarget.style.border = "1px solid transparent";
                    e.currentTarget.style.color = "var(--color-text-muted)";
                  }
                }}
              >
                <span>{MONTHS[m - 1]}</span>
                <span className="flex items-center gap-2">
                  {pendingCount(viewYear, m) > 0 && (
                    <span
                      className="text-[10px] font-semibold leading-none min-w-4 text-center px-1.5 py-0.5 rounded-full text-white"
                      style={{ background: "var(--color-expense-mid)" }}
                    >
                      {pendingCount(viewYear, m)}
                    </span>
                  )}
                  <span className="w-2 h-2 rounded-full flex-shrink-0" style={dotStyle(viewYear, m)} />
                </span>
              </button>
            );
          })}
        </div>
      </ScrollArea>

      {/* Footer */}
      <div className="p-2.5 flex flex-col gap-1.5" style={{ borderTop: "1px solid var(--glass-border)" }}>
        <NewMonthPicker year={viewYear} existingMonths={monthsInYear} onPick={handlePickMonth} />
        <div className="flex gap-1.5">
          <Button size="sm" onClick={() => exportJSON(months)} className="flex-1 !rounded-xl !py-2">
            <IconDownload size={13} />
            Export
          </Button>
          <Button size="sm" onClick={() => importJSON(setMonths, onReplaceAll)} className="flex-1 !rounded-xl !py-2">
            <IconUpload size={13} />
            Import
          </Button>
        </div>

        {/* User row */}
        <div className="flex items-center gap-2.5 px-2 pt-2 mt-0.5" style={{ borderTop: "1px solid var(--glass-border-subtle)" }}>
          <div
            className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold uppercase flex-shrink-0"
            style={{
              background: "var(--color-accent-light)",
              color: "var(--color-accent)",
              border: "1.5px solid var(--glass-border)",
            }}
          >
            {user?.photoURL ? (
              <img
                src={user.photoURL}
                alt="avatar"
                referrerPolicy="no-referrer"
                className="w-7 h-7 rounded-full object-cover"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                  e.currentTarget.parentElement!.textContent = avatarLetter.toUpperCase();
                }}
              />
            ) : (
              avatarLetter
            )}
          </div>
          <span className="text-xs truncate flex-1 min-w-0 font-medium" style={{ color: "var(--color-text-secondary)" }}>
            {user?.displayName ?? user?.email}
          </span>
          <button
            onClick={() => setShowAbout(true)}
            title="About"
            aria-label="About"
            className="flex-shrink-0 p-1.5 rounded-lg bg-transparent border-none cursor-pointer transition-colors"
            style={{ color: "var(--color-text-muted)" }}
            onMouseEnter={(e) => (e.currentTarget.style.color = "var(--color-accent)")}
            onMouseLeave={(e) => (e.currentTarget.style.color = "var(--color-text-muted)")}
          >
            <IconInfoCircle size={14} />
          </button>
          <button
            onClick={logout}
            title="Sign out"
            className="flex-shrink-0 p-1.5 rounded-lg bg-transparent border-none cursor-pointer transition-colors"
            style={{ color: "var(--color-text-muted)" }}
            onMouseEnter={(e) => (e.currentTarget.style.color = "var(--color-expense-mid)")}
            onMouseLeave={(e) => (e.currentTarget.style.color = "var(--color-text-muted)")}
          >
            <IconLogout size={14} />
          </button>
        </div>
      </div>

      {showAbout && <AboutModal onClose={() => setShowAbout(false)} />}
    </aside>
  );
}
