import type { ReactNode } from "react";

type Props = { x: number; y: number; w: number; h: number; className?: string; children: ReactNode };

/** Places HTML on the picture, in percentages of the stage box. Desktop and tablet only. */
export function InStage({ x, y, w, h, className, children }: Props) {
  return (
    <div className="stage stage-overlay land:hidden" data-view="section" data-phone="none">
      <div className="stage-box">
        <div className={`absolute ${className ?? ""}`} style={{ left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%` }}>
          {children}
        </div>
      </div>
    </div>
  );
}
