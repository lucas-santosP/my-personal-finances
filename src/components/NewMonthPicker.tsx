import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { IconCheck, IconPlus } from "@tabler/icons-react";
import { MONTHS } from "../constants";
import { Button } from "./Button";

interface Props {
  year: number;
  existingMonths: number[];
  onPick: (month: number) => void;
}

const ALL_MONTHS = Array.from({ length: 12 }, (_value, index) => index + 1);

export function NewMonthPicker({ year, existingMonths, onPick }: Props) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const existing = new Set(existingMonths);
  const isFull = existing.size >= 12;
  const suggested = ALL_MONTHS.find((month) => !existing.has(month)) ?? null;

  useEffect(() => {
    if (!open) {
      return;
    }
    function handlePointerDown(event: PointerEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  useEffect(() => {
    setOpen(false);
  }, [year]);

  function handlePick(month: number) {
    setOpen(false);
    onPick(month);
  }

  return (
    <div ref={containerRef} className="relative">
      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label={`Choose a month to create in ${year}`}
            className="glass-strong absolute bottom-full left-0 right-0 mb-2 rounded-xl p-2.5 z-20"
            style={{ boxShadow: "var(--glass-shadow-lg)" }}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.16, ease: "easeOut" } }}
            exit={{ opacity: 0, y: 4, transition: { duration: 0.1, ease: "easeIn" } }}
          >
            <p className="px-1 pb-2 text-[10px] font-semibold uppercase tracking-widest" style={{ color: "var(--color-text-muted)" }}>
              New month · {year}
            </p>
            <div className="grid grid-cols-3 gap-1.5">
              {ALL_MONTHS.map((month) => {
                const exists = existing.has(month);
                const isSuggested = month === suggested;
                return (
                  <button
                    key={month}
                    type="button"
                    disabled={exists}
                    onClick={() => handlePick(month)}
                    title={exists ? `${MONTHS[month - 1]} already exists` : `Create ${MONTHS[month - 1]} ${year}`}
                    className="relative flex items-center justify-center gap-1 rounded-lg py-1.5 text-xs font-semibold transition-colors border cursor-pointer disabled:cursor-not-allowed enabled:hover:bg-sky-100/80 enabled:hover:text-sky-700"
                    style={
                      exists
                        ? {
                            background: "transparent",
                            borderColor: "transparent",
                            color: "var(--color-text-muted)",
                            opacity: 0.55,
                          }
                        : {
                            background: isSuggested ? "var(--color-accent-light)" : "var(--glass-bg-input)",
                            borderColor: isSuggested ? "var(--color-accent)" : "var(--glass-border-input)",
                            color: isSuggested ? "var(--color-accent-hover)" : "var(--color-text-secondary)",
                          }
                    }
                  >
                    {exists && <IconCheck size={10} />}
                    {MONTHS[month - 1].slice(0, 3)}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <Button
        variant="primary"
        size="sm"
        disabled={isFull}
        aria-expanded={open}
        aria-haspopup="dialog"
        title={isFull ? `All 12 months of ${year} already exist` : undefined}
        onClick={() => setOpen((current) => !current)}
        className="w-full !rounded-xl !py-2"
      >
        <IconPlus size={13} />
        New month
      </Button>
    </div>
  );
}
