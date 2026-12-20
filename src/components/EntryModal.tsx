import { useState, useEffect } from "react";
import { motion, useDragControls, useIsPresent } from "motion/react";
import type { PanInfo } from "motion/react";
import { IconCheck, IconPlus, IconX } from "@tabler/icons-react";
import { INCOME_CATS, EXPENSE_CATS } from "../constants";
import { DayPickerInput } from "./DayPickerInput";
import { Button } from "./Button";
import type { Entry, Section } from "../types";
import { ScrollArea } from "./ScrollArea";
import { useMediaQuery } from "../hooks/useMediaQuery";

interface FormState {
  description: string;
  note: string;
  kind: "PF" | "PJ";
  category: string;
  dueDay: string;
  value: string;
  paid: boolean;
}

const emptyForm = (section: Section): FormState => ({
  description: "",
  note: "",
  kind: "PF",
  category: section === "income" ? "Salary" : "Housing",
  dueDay: "",
  value: "",
  paid: false,
});

interface Props {
  section: Section;
  entry: Entry | null;
  onSave: (entry: Omit<Entry, "id"> & { id?: string }) => void;
  onClose: () => void;
  year: number;
  month: number;
}

function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <label className="text-[10px] font-semibold uppercase tracking-widest" style={{ color: "var(--color-text-muted)" }}>
      {children}
    </label>
  );
}

export function EntryModal({ section, entry, onSave, onClose, year, month }: Props) {
  const [form, setForm] = useState<FormState>(entry ? { ...entry, value: String(entry.value), dueDay: entry.dueDay ?? "" } : emptyForm(section));
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => setForm((f) => ({ ...f, [k]: v }));
  const cats = section === "income" ? INCOME_CATS : EXPENSE_CATS;
  const isEdit = !!entry;
  const selectedDay = form.dueDay ? Number(form.dueDay) : null;
  const accentColor = section === "income" ? "var(--color-income)" : "var(--color-expense)";
  const accentLight = section === "income" ? "var(--color-income-light)" : "var(--color-expense-light)";

  const validate = () => {
    const e: Partial<Record<keyof FormState, string>> = {};
    if (!form.description.trim()) e.description = "Description is required.";
    if (!form.value || isNaN(Number(form.value)) || Number(form.value) <= 0) e.value = "Enter a valid amount greater than 0.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = () => {
    if (validate()) onSave({ ...form, value: Number(form.value), id: entry?.id });
  };

  const isDesktop = useMediaQuery("(min-width: 768px)");
  const isPresent = useIsPresent();
  const dragControls = useDragControls();

  function startDrag(e: React.PointerEvent) {
    if (!isDesktop) {
      dragControls.start(e);
    }
  }

  function handleDragEnd(_event: unknown, info: PanInfo) {
    if (info.offset.y > 120 || info.velocity.y > 600) {
      onClose();
    }
  }

  const panelMotion = isDesktop
    ? {
        initial: { opacity: 0, scale: 0.94, y: 24 },
        animate: { opacity: 1, scale: 1, y: 0, transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] as const } },
        exit: { opacity: 0, scale: 0.96, y: 16, transition: { duration: 0.18, ease: "easeIn" as const } },
      }
    : {
        initial: { y: "100%" },
        animate: { y: 0, transition: { type: "spring" as const, damping: 34, stiffness: 340 } },
        exit: { y: "100%", transition: { duration: 0.22, ease: "easeIn" as const } },
      };

  useEffect(() => {
    if (!isPresent) {
      return;
    }
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Enter" && !e.shiftKey) handleSave();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form, errors, isPresent]);

  return (
    <motion.div
      className="fixed inset-0 flex items-end md:items-center justify-center z-50 md:p-5"
      style={{ backdropFilter: "blur(6px)", WebkitBackdropFilter: "blur(6px)" }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      {/* Overlay tint */}
      <motion.div
        className="absolute inset-0"
        style={{ background: "rgba(12, 26, 46, 0.25)" }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      />

      {/* Modal panel */}
      <motion.div
        className="relative rounded-t-3xl md:rounded-2xl w-full md:max-w-md lg:max-w-lg flex flex-col h-[92dvh] md:h-auto max-h-[92dvh] overflow-hidden"
        style={{
          background: "rgba(245, 251, 255, 0.94)",
          backdropFilter: "blur(28px)",
          WebkitBackdropFilter: "blur(28px)",
          border: "1px solid var(--glass-border)",
          boxShadow: "var(--glass-shadow-lg)",
        }}
        {...panelMotion}
        drag={isDesktop ? false : "y"}
        dragControls={dragControls}
        dragListener={false}
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0, bottom: 0.7 }}
        onDragEnd={handleDragEnd}
      >
        {/* Mobile drag handle */}
        <div className="md:hidden flex justify-center pt-3 pb-1 flex-shrink-0 touch-none cursor-grab" onPointerDown={startDrag}>
          <div className="w-10 h-1 rounded-full" style={{ background: "var(--glass-border-input)" }} />
        </div>

        {/* Header */}
        <div
          className="flex items-center justify-between px-5 py-4 flex-shrink-0 touch-none md:touch-auto"
          style={{ borderBottom: "1px solid var(--glass-border)" }}
          onPointerDown={startDrag}
        >
          <div className="flex items-center gap-2.5">
            <div className="w-2 h-2 rounded-full" style={{ background: accentColor }} />
            <p className="text-sm font-bold" style={{ color: "var(--color-text-primary)" }}>
              {isEdit ? "Edit" : "Add"} {section === "income" ? "income" : "expense"}
            </p>
          </div>
          <button
            onClick={onClose}
            className="flex items-center justify-center cursor-pointer transition-all duration-150 flex-shrink-0"
            style={{
              width: "28px",
              height: "28px",
              borderRadius: "50%",
              background: "linear-gradient(180deg, rgba(255,255,255,0.92) 0%, rgba(224,242,254,0.72) 100%)",
              border: "1px solid rgba(14,165,233,0.22)",
              color: "var(--color-text-muted)",
              boxShadow: "0 1px 0 rgba(255,255,255,0.95) inset, 0 2px 4px rgba(14,165,233,0.08)",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = "var(--color-accent)";
              e.currentTarget.style.borderColor = "rgba(14,165,233,0.45)";
              e.currentTarget.style.background = "linear-gradient(180deg, rgba(255,255,255,0.98) 0%, rgba(186,230,253,0.88) 100%)";
              e.currentTarget.style.boxShadow = "0 1px 0 rgba(255,255,255,0.95) inset, 0 2px 8px rgba(14,165,233,0.2)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = "var(--color-text-muted)";
              e.currentTarget.style.borderColor = "rgba(14,165,233,0.22)";
              e.currentTarget.style.background = "linear-gradient(180deg, rgba(255,255,255,0.92) 0%, rgba(224,242,254,0.72) 100%)";
              e.currentTarget.style.boxShadow = "0 1px 0 rgba(255,255,255,0.95) inset, 0 2px 4px rgba(14,165,233,0.08)";
            }}
          >
            <IconX size={13} />
          </button>
        </div>

        {/* Form */}
        <ScrollArea className="flex-1 min-h-0">
          <div className="p-5 flex flex-col gap-4">
            {/* Description */}
            <div className="flex flex-col gap-1.5">
              <FieldLabel>Description</FieldLabel>
              <input
                value={form.description}
                onChange={(e) => {
                  set("description", e.target.value);
                  if (errors.description) setErrors((p) => ({ ...p, description: undefined }));
                }}
                placeholder="e.g. Salary, Rent, Netflix…"
                className="input-aero"
                style={
                  errors.description
                    ? {
                        borderColor: "var(--color-expense-mid)",
                        background: "var(--color-expense-light)",
                      }
                    : {}
                }
              />
              {errors.description && (
                <span className="text-xs font-medium" style={{ color: "var(--color-expense)" }}>
                  {errors.description}
                </span>
              )}
            </div>

            {/* Value + Due day */}
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <FieldLabel>Value</FieldLabel>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.value}
                  onChange={(e) => {
                    set("value", e.target.value);
                    if (errors.value) setErrors((p) => ({ ...p, value: undefined }));
                  }}
                  placeholder="0.00"
                  className="input-aero"
                  style={
                    errors.value
                      ? {
                          borderColor: "var(--color-expense-mid)",
                          background: "var(--color-expense-light)",
                        }
                      : {}
                  }
                />
                {errors.value && (
                  <span className="text-xs font-medium" style={{ color: "var(--color-expense)" }}>
                    {errors.value}
                  </span>
                )}
              </div>
              <div className="flex flex-col gap-1.5">
                <FieldLabel>{section === "income" ? "Received day" : "Due day"}</FieldLabel>
                <div className="flex gap-1.5">
                  <DayPickerInput
                    year={year}
                    month={month}
                    value={selectedDay}
                    onChange={(d) => set("dueDay", d ? String(d) : "")}
                    className="input-aero flex-1 min-w-0 cursor-pointer"
                  />
                  {form.dueDay && (
                    <button
                      onClick={() => set("dueDay", "")}
                      className="px-2.5 rounded-xl border-none cursor-pointer transition-colors"
                      style={{
                        background: "var(--glass-bg-strong)",
                        border: "1px solid var(--glass-border)",
                        color: "var(--color-text-muted)",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.color = "var(--color-expense-mid)";
                        e.currentTarget.style.borderColor = "var(--color-expense-mid)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.color = "var(--color-text-muted)";
                        e.currentTarget.style.borderColor = "var(--glass-border)";
                      }}
                    >
                      <IconX size={13} />
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Category + Type */}
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <FieldLabel>Category</FieldLabel>
                <select value={form.category} onChange={(e) => set("category", e.target.value)} className="input-aero">
                  {cats.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div className="flex flex-col gap-1.5">
                <FieldLabel>Type</FieldLabel>
                <div className="flex gap-2 pt-0.5">
                  {(["PF", "PJ"] as const).map((t) => (
                    <button
                      key={t}
                      onClick={() => set("kind", t)}
                      className="flex-1 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-all duration-150 border"
                      style={
                        form.kind === t
                          ? {
                              background: accentLight,
                              borderColor: accentColor,
                              color: accentColor,
                              boxShadow: `0 0 0 1px ${accentColor}22`,
                            }
                          : {
                              background: "var(--glass-bg)",
                              borderColor: "var(--glass-border-input)",
                              color: "var(--color-text-muted)",
                            }
                      }
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Note */}
            <div className="flex flex-col gap-1.5">
              <FieldLabel>
                Note <span className="normal-case font-normal">(optional)</span>
              </FieldLabel>
              <textarea
                value={form.note}
                onChange={(e) => set("note", e.target.value)}
                placeholder="Any extra detail…"
                rows={2}
                className="input-aero resize-none leading-snug"
              />
            </div>

            {/* Paid toggle */}
            <div className="flex items-center gap-3 cursor-pointer select-none py-1" onClick={() => set("paid", !form.paid)}>
              <div
                className="w-6 h-6 rounded-lg inline-flex items-center justify-center transition-all duration-150"
                style={
                  form.paid
                    ? {
                        background: "var(--color-income-light)",
                        border: "1.5px solid var(--color-income-mid)",
                        color: "var(--color-income)",
                      }
                    : {
                        background: "var(--glass-bg-input)",
                        border: "1.5px solid var(--glass-border-input)",
                        color: "var(--color-text-muted)",
                      }
                }
              >
                <IconCheck size={12} style={{ opacity: form.paid ? 1 : 0, transition: "opacity 0.15s" }} />
              </div>
              <span className="text-sm font-medium" style={{ color: "var(--color-text-secondary)" }}>
                Mark as {section === "income" ? "received" : "paid"}
              </span>
            </div>
          </div>
        </ScrollArea>

        <div
          className="flex gap-2.5 px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] flex-shrink-0"
          style={{ borderTop: "1px solid var(--glass-border)" }}
        >
          <Button onClick={onClose} className="flex-1 !py-2.5">
            Cancel
          </Button>
          <Button
            variant={section === "expenses" ? "danger" : "primary"}
            onClick={handleSave}
            className="flex-1 !py-2.5"
            style={
              section === "income"
                ? {
                    background: "linear-gradient(180deg, #2dd4bf 0%, #14b8a6 45%, #0f766e 100%)",
                    boxShadow: "0 1px 0 rgba(255,255,255,0.35) inset, 0 -1px 0 rgba(0,0,0,0.12) inset, 0 2px 8px rgba(20, 184, 166, 0.4)",
                  }
                : undefined
            }
          >
            <IconPlus size={13} />
            <span>{isEdit ? "Save changes" : "Add"}</span>
          </Button>
        </div>
      </motion.div>
    </motion.div>
  );
}
