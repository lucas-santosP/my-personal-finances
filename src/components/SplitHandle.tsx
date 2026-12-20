import { useRef } from "react";
import type { KeyboardEvent, PointerEvent, RefObject } from "react";

interface Props {
  containerRef: RefObject<HTMLDivElement>;
  ratio: number;
  min: number;
  max: number;
  onChange: (ratio: number) => void;
  onCommit: (ratio: number) => void;
  onReset: () => void;
}

const KEYBOARD_STEP = 0.05;

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function SplitHandle({ containerRef, ratio, min, max, onChange, onCommit, onReset }: Props) {
  const draggingRef = useRef(false);
  const latestRef = useRef(ratio);

  function ratioFromPointer(clientY: number) {
    const container = containerRef.current;
    if (!container) {
      return latestRef.current;
    }
    const rect = container.getBoundingClientRect();
    return clamp((clientY - rect.top) / rect.height, min, max);
  }

  function handlePointerDown(e: PointerEvent<HTMLDivElement>) {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    draggingRef.current = true;
    document.body.style.cursor = "ns-resize";
    document.body.style.userSelect = "none";
  }

  function handlePointerMove(e: PointerEvent<HTMLDivElement>) {
    if (!draggingRef.current) {
      return;
    }
    const next = ratioFromPointer(e.clientY);
    latestRef.current = next;
    onChange(next);
  }

  function handlePointerUp(e: PointerEvent<HTMLDivElement>) {
    if (!draggingRef.current) {
      return;
    }
    draggingRef.current = false;
    e.currentTarget.releasePointerCapture(e.pointerId);
    document.body.style.cursor = "";
    document.body.style.userSelect = "";
    onCommit(latestRef.current);
  }

  function handleKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    let next: number | null = null;
    if (e.key === "ArrowUp") {
      next = ratio - KEYBOARD_STEP;
    } else if (e.key === "ArrowDown") {
      next = ratio + KEYBOARD_STEP;
    } else if (e.key === "Home") {
      next = min;
    } else if (e.key === "End") {
      next = max;
    }
    if (next === null) {
      return;
    }
    e.preventDefault();
    const clamped = clamp(next, min, max);
    latestRef.current = clamped;
    onChange(clamped);
    onCommit(clamped);
  }

  return (
    <div
      role="separator"
      aria-orientation="horizontal"
      aria-label="Resize income and expenses tables"
      aria-valuenow={Math.round(ratio * 100)}
      aria-valuemin={Math.round(min * 100)}
      aria-valuemax={Math.round(max * 100)}
      tabIndex={0}
      title="Drag to resize · double-click to reset"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onDoubleClick={onReset}
      onKeyDown={handleKeyDown}
      className="group hidden md:flex flex-shrink-0 h-3 -my-1.5 items-center justify-center cursor-ns-resize touch-none rounded-full outline-none focus-visible:ring-2 focus-visible:ring-sky-400/60"
    >
      <div
        className="h-1 w-12 rounded-full transition-all group-hover:w-20 group-active:w-24"
        style={{
          background: "linear-gradient(180deg, rgba(255,255,255,0.95) 0%, rgba(14,165,233,0.45) 100%)",
          boxShadow: "0 1px 4px var(--color-accent-glow), 0 1px 0 rgba(255,255,255,0.9) inset",
        }}
      />
    </div>
  );
}
