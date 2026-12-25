"use client";

import { Button, type ButtonProps } from "@/components/ui/Button";
import { cx } from "@/components/ui/cx";
import { useStore, type Overlay } from "@/store";

export function OverlayButton({ overlay, className, ...props }: ButtonProps & { overlay: Exclude<Overlay, null> }) {
  const set = useStore((s) => s.set);
  return <Button {...props} className={cx("js-only", className)} onClick={() => set({ overlay })} />;
}
