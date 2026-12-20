import type { ReactNode, CSSProperties } from "react";

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  strong?: boolean;
  gloss?: boolean;
  onClick?: () => void;
}

export function GlassCard({
  children,
  className = "",
  style,
  strong = false,
  gloss = false,
  onClick,
}: GlassCardProps) {
  const base = strong ? "glass-strong" : "glass";
  const glossClass = gloss ? "glass-gloss" : "";

  return (
    <div
      className={`${base} ${glossClass} rounded-2xl relative ${className}`}
      style={style}
      onClick={onClick}
    >
      {children}
    </div>
  );
}
