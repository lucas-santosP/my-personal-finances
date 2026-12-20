import { OverlayScrollbarsComponent } from "overlayscrollbars-react";
import type { PartialOptions } from "overlayscrollbars";
import type { ReactNode } from "react";

type Axis = "x" | "y" | "both";

interface Props {
  children: ReactNode;
  className?: string;
  axis?: Axis;
}

function buildOptions(axis: Axis): PartialOptions {
  return {
    overflow: {
      x: axis === "y" ? "hidden" : "scroll",
      y: axis === "x" ? "hidden" : "scroll",
    },
    scrollbars: {
      theme: "os-theme-aero",
      autoHide: "leave",
      autoHideDelay: 400,
      clickScroll: true,
    },
  };
}

export function ScrollArea({ children, className, axis = "y" }: Props) {
  return (
    <OverlayScrollbarsComponent className={className} options={buildOptions(axis)} defer>
      {children}
    </OverlayScrollbarsComponent>
  );
}
