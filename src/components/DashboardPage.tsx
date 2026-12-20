import { useMemo } from "react";
import { motion } from "motion/react";
import { IconMenu2 } from "@tabler/icons-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { MONTHS } from "../constants";
import { calcMonth, fmt, getMonthsForYear, monthKey } from "../utils/finance";
import type { MonthsMap, View } from "../types";

interface TipProps {
  active?: boolean;
  payload?: Array<{ name: string; value: number; color: string }>;
  label?: string;
}

function Tip({ active, payload, label }: TipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div
      className="glass-strong rounded-xl px-3 py-2.5 text-xs"
      style={{ boxShadow: "var(--glass-shadow-md)" }}
    >
      <p className="font-semibold mb-1.5" style={{ color: "var(--color-text-primary)" }}>
        {label}
      </p>
      {payload.map((p) => (
        <p key={p.name} className="font-medium" style={{ color: p.color }}>
          {p.name}: {fmt(p.value)}
        </p>
      ))}
    </div>
  );
}

interface Props {
  months: MonthsMap;
  setView: (v: View) => void;
  viewYear: number;
  onOpenSidebar: () => void;
}

const floatIn = (delay = 0) => ({
  initial: { opacity: 0, y: 14 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] as [number, number, number, number], delay },
  },
});

export function DashboardPage({
  months,
  setView,
  viewYear,
  onOpenSidebar,
}: Props) {
  const currentYear = viewYear;
  const monthsInYear = getMonthsForYear(months, currentYear);

  const chartData = MONTHS.map((name, i) => {
    const key = monthKey(currentYear, i + 1);
    const d = months[key];
    if (!d)
      return { name: name.slice(0, 3), income: undefined, expenses: undefined };
    const { totalIncome, totalExpenses } = calcMonth(d);
    return { name: name.slice(0, 3), income: totalIncome, expenses: totalExpenses };
  });

  const chartValues = chartData.flatMap((d) =>
    [d.income, d.expenses].filter((v): v is number => v !== undefined),
  );
  const chartMin = Math.max(
    0,
    Math.floor((Math.min(...chartValues) * 0.9) / 1000) * 1000,
  );
  const chartMax =
    Math.ceil((Math.max(...chartValues) * 1.05) / 1000) * 1000;

  const yearStats = useMemo(() => {
    let income = 0,
      expenses = 0;
    monthsInYear.forEach((m) => {
      const c = calcMonth(months[monthKey(currentYear, m)]);
      income += c.totalIncome;
      expenses += c.totalExpenses;
    });
    return {
      income,
      expenses,
      balance: income - expenses,
      months: monthsInYear.length,
    };
  }, [months, currentYear, monthsInYear]);

  const catTotals: Record<string, number> = {};
  monthsInYear.forEach((m) => {
    months[monthKey(currentYear, m)].expenses.forEach((e) => {
      catTotals[e.category] = (catTotals[e.category] || 0) + Number(e.value || 0);
    });
  });
  const catList = Object.entries(catTotals)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);
  const maxCat = catList[0]?.[1] || 1;

  const statCards = [
    {
      label: "Total income",
      value: fmt(yearStats.income),
      color: "var(--color-income)",
      light: "var(--color-income-light)",
      glow: "rgba(20,184,166,0.22)",
    },
    {
      label: "Total expenses",
      value: fmt(yearStats.expenses),
      color: "var(--color-expense)",
      light: "var(--color-expense-light)",
      glow: "rgba(244,63,94,0.22)",
    },
    {
      label: "Net balance",
      value: fmt(yearStats.balance),
      color:
        yearStats.balance >= 0
          ? "var(--color-income)"
          : "var(--color-expense)",
      light:
        yearStats.balance >= 0
          ? "var(--color-income-light)"
          : "var(--color-expense-light)",
      glow: yearStats.balance >= 0 ? "rgba(20,184,166,0.22)" : "rgba(244,63,94,0.22)",
    },
    {
      label: "Months tracked",
      value: yearStats.months,
      color: "var(--color-accent)",
      light: "var(--color-accent-light)",
      glow: "rgba(14,165,233,0.22)",
    },
  ];

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div
        className="flex-shrink-0 px-4 md:px-6 py-5"
        style={{ borderBottom: "1px solid var(--glass-border)", background: "var(--glass-bg-strong)" }}
      >
        <div className="flex items-center gap-2">
          <button
            onClick={onOpenSidebar}
            className="md:hidden p-1.5 -ml-1 rounded-xl border-none bg-transparent cursor-pointer transition-colors"
            style={{ color: "var(--color-text-muted)" }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.color = "var(--color-accent)")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.color = "var(--color-text-muted)")
            }
          >
            <IconMenu2 size={20} />
          </button>
          <div>
            <h1
              className="text-xl font-bold"
              style={{ color: "var(--color-text-primary)" }}
            >
              Dashboard
            </h1>
            <p
              className="text-xs mt-0.5 font-medium"
              style={{ color: "var(--color-text-muted)" }}
            >
              {currentYear} overview · {yearStats.months} months tracked
            </p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 md:px-6 py-5 flex flex-col gap-4">
        {/* Stat cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {statCards.map((s, i) => (
            <motion.div
              key={s.label}
              {...floatIn(i * 0.06)}
              className="glass-gloss rounded-2xl px-4 py-3.5 relative overflow-hidden"
              style={{
                background: `linear-gradient(160deg, ${s.light} 0%, rgba(255,255,255,0.62) 100%)`,
                backdropFilter: "blur(18px)",
                WebkitBackdropFilter: "blur(18px)",
                border: "1px solid rgba(255,255,255,0.88)",
                boxShadow: `0 4px 20px ${s.glow}, 0 1px 3px rgba(12,26,46,0.06), 0 1px 0 rgba(255,255,255,0.95) inset`,
              }}
            >
              <div className="absolute top-0 left-0 right-0 h-0.5 rounded-t-2xl" style={{ background: s.color }} />
              <p className="text-xs font-medium mb-1.5" style={{ color: "var(--color-text-secondary)" }}>
                {s.label}
              </p>
              <p className="text-lg font-bold" style={{ color: s.color }}>
                {s.value}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Empty state */}
        {monthsInYear.length === 0 && (
          <motion.div
            {...floatIn(0.1)}
            className="glass rounded-2xl px-4 py-3.5 text-sm font-medium"
            style={{
              borderColor: "var(--color-pending-light)",
              color: "var(--color-pending)",
              background: "var(--color-pending-light)",
            }}
          >
            No data for {currentYear}. Add a month from the sidebar to get started.
          </motion.div>
        )}

        {/* Chart */}
        <motion.div
          {...floatIn(0.1)}
          className="glass rounded-2xl px-5 pt-4 pb-3"
        >
          <p
            className="text-xs font-semibold mb-3"
            style={{ color: "var(--color-text-muted)" }}
          >
            Monthly income vs expenses — {currentYear}
          </p>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={chartData}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="rgba(14, 165, 233, 0.1)"
                vertical={false}
              />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 11, fill: "var(--color-text-muted)", fontFamily: "var(--font-sans)" }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: "var(--color-text-muted)", fontFamily: "var(--font-sans)" }}
                axisLine={false}
                tickLine={false}
                tickCount={4}
                domain={chartValues.length > 0 ? [chartMin, chartMax] : [0, 1000]}
                tickFormatter={(v: number) => `$${(v / 1000).toFixed(0)}k`}
              />
              <Tooltip content={<Tip />} />
              <Line
                type="monotone"
                dataKey="income"
                stroke="#14b8a6"
                strokeWidth={2.5}
                dot={{ r: 3.5, fill: "#14b8a6", strokeWidth: 0 }}
                activeDot={{ r: 5, fill: "#14b8a6", strokeWidth: 2, stroke: "rgba(20,184,166,0.3)" }}
                name="Income"
              />
              <Line
                type="monotone"
                dataKey="expenses"
                stroke="#f43f5e"
                strokeWidth={2.5}
                dot={{ r: 3.5, fill: "#f43f5e", strokeWidth: 0 }}
                activeDot={{ r: 5, fill: "#f43f5e", strokeWidth: 2, stroke: "rgba(244,63,94,0.3)" }}
                name="Expenses"
              />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Category breakdown */}
          <motion.div
            {...floatIn(0.16)}
            className="glass rounded-2xl px-5 pt-4 pb-4"
          >
            <p
              className="text-xs font-semibold mb-3"
              style={{ color: "var(--color-text-muted)" }}
            >
              Expenses by category — {currentYear}
            </p>
            {catList.length === 0 ? (
              <p
                className="text-sm"
                style={{ color: "var(--color-text-muted)" }}
              >
                No expense data yet.
              </p>
            ) : (
              catList.map(([cat, val]) => (
                <div key={cat} className="flex items-center gap-2.5 py-1.5">
                  <span
                    className="w-20 text-xs truncate font-medium"
                    style={{ color: "var(--color-text-secondary)" }}
                  >
                    {cat}
                  </span>
                  <div
                    className="flex-1 h-1.5 rounded-full overflow-hidden"
                    style={{ background: "var(--color-expense-light)" }}
                  >
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${(val / maxCat) * 100}%`,
                        background: "var(--color-expense-mid)",
                        opacity: 0.75,
                      }}
                    />
                  </div>
                  <span
                    className="w-16 text-right text-xs font-medium"
                    style={{ color: "var(--color-text-muted)" }}
                  >
                    {fmt(val)}
                  </span>
                </div>
              ))
            )}
          </motion.div>

          {/* Monthly summary */}
          <motion.div
            {...floatIn(0.2)}
            className="glass rounded-2xl px-5 pt-4 pb-2"
          >
            <p
              className="text-xs font-semibold mb-3"
              style={{ color: "var(--color-text-muted)" }}
            >
              Monthly summary — {currentYear}
            </p>
            {monthsInYear.length === 0 && (
              <p
                className="text-sm py-2"
                style={{ color: "var(--color-text-muted)" }}
              >
                No months tracked yet.
              </p>
            )}
            {monthsInYear.map((m) => {
              const { balance, totalIncome, totalExpenses } = calcMonth(
                months[monthKey(currentYear, m)],
              );
              return (
                <button
                  key={m}
                  onClick={() =>
                    setView({ page: "month", year: currentYear, month: m })
                  }
                  className="flex items-center justify-between w-full py-2.5 rounded-xl px-2 -mx-2 transition-all duration-150 bg-transparent border-none cursor-pointer"
                  style={{ borderBottom: "1px solid var(--glass-border-subtle)" }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = "var(--glass-bg)";
                    e.currentTarget.style.borderBottomColor = "transparent";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "transparent";
                    e.currentTarget.style.borderBottomColor =
                      "var(--glass-border-subtle)";
                  }}
                >
                  <span
                    className="text-sm font-semibold"
                    style={{ color: "var(--color-text-primary)" }}
                  >
                    {MONTHS[m - 1]}
                  </span>
                  <div className="flex items-center gap-2">
                    <span
                      className="hidden sm:inline text-xs font-medium"
                      style={{ color: "var(--color-income)" }}
                    >
                      {fmt(totalIncome)}
                    </span>
                    <span
                      className="hidden sm:inline text-xs font-medium"
                      style={{ color: "var(--color-expense)" }}
                    >
                      {fmt(totalExpenses)}
                    </span>
                    <span
                      className="text-xs font-bold w-16 text-right"
                      style={{
                        color:
                          balance >= 0
                            ? "var(--color-income)"
                            : "var(--color-expense)",
                      }}
                    >
                      {balance >= 0 ? "+" : ""}
                      {fmt(balance)}
                    </span>
                  </div>
                </button>
              );
            })}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
