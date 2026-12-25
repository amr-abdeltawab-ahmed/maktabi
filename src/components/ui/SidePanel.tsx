import type { CSSProperties, ReactNode } from "react";
import { cx } from "./cx";

type Props = {
  label: string;
  /** Width on desktop. */
  width?: 460 | 480 | 600;
  /** "sheet" is a half-height bottom sheet on phones; an element with id="more" targeted by a link fills the screen. */
  phone?: "sheet" | "page";
  className?: string;
  children: ReactNode;
};

export function SidePanel({ label, width = 600, phone = "page", className, children }: Props) {
  return (
    <section aria-label={label} data-phone={phone} className={cx("side-panel", className)} style={{ "--panel-width": `${width}px` } as CSSProperties}>
      {phone === "sheet" && <span aria-hidden="true" className="mx-auto mb-4 hidden h-1 w-10 rounded-full bg-thumb phone:block" />}
      {children}
    </section>
  );
}
