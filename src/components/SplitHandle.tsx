import { useRef } from "react";
import type { KeyboardEvent, PointerEvent, RefObject } from "react";

export type SplitDirection = "row" | "column";

interface Props {
  containerRef: RefObject<HTMLDivElement>;
  direction: SplitDirection;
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

export function SplitHandle({ containerRef, direction, ratio, min, max, onChange, onCommit, onReset }: Props) {
  const draggingRef = useRef(false);
  const latestRef = useRef(ratio);
  const isRow = direction === "row";
  const cursor = isRow ? "ew-resize" : "ns-resize";
  const decreaseKey = isRow ? "ArrowLeft" : "ArrowUp";
  const increaseKey = isRow ? "ArrowRight" : "ArrowDown";

  function ratioFromPointer(clientX: number, clientY: number) {
    const container = containerRef.current;
    if (!container) {
      return latestRef.current;
    }
    const rect = container.getBoundingClientRect();
    const raw = isRow ? (clientX - rect.left) / rect.width : (clientY - rect.top) / rect.height;
    return clamp(raw, min, max);
  }

  function handlePointerDown(e: PointerEvent<HTMLDivElement>) {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    draggingRef.current = true;
    document.body.style.cursor = cursor;
    document.body.style.userSelect = "none";
  }

  function handlePointerMove(e: PointerEvent<HTMLDivElement>) {
    if (!draggingRef.current) {
      return;
    }
    const next = ratioFromPointer(e.clientX, e.clientY);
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
    if (e.key === decreaseKey) {
      next = ratio - KEYBOARD_STEP;
    } else if (e.key === increaseKey) {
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

  const hitAreaClass = isRow ? "w-3 -mx-1.5 flex-col cursor-ew-resize" : "h-3 -my-1.5 cursor-ns-resize";
  const pillClass = isRow ? "w-1 h-12 group-hover:h-20 group-active:h-24" : "h-1 w-12 group-hover:w-20 group-active:w-24";
  const pillGradient = isRow ? "90deg" : "180deg";

  return (
    <div
      role="separator"
      aria-orientation={isRow ? "vertical" : "horizontal"}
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
      className={`group hidden md:flex flex-shrink-0 items-center justify-center touch-none rounded-full outline-none focus-visible:ring-2 focus-visible:ring-sky-400/60 ${hitAreaClass}`}
    >
      <div
        className={`rounded-full transition-all ${pillClass}`}
        style={{
          background: `linear-gradient(${pillGradient}, rgba(255,255,255,0.95) 0%, rgba(14,165,233,0.45) 100%)`,
          boxShadow: "0 1px 4px var(--color-accent-glow), 0 1px 0 rgba(255,255,255,0.9) inset",
        }}
      />
    </div>
  );
}
