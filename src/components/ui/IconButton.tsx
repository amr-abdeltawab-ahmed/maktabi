import Link from "next/link";
import type { ComponentPropsWithoutRef } from "react";
import { cx } from "./cx";
import { Icon, type IconName } from "./Icon";

type Props = { icon: IconName; label: string; href?: string } & Omit<ComponentPropsWithoutRef<"button">, "children">;

export function IconButton({ icon, label, href, className, ...rest }: Props) {
  const classes = cx("inline-flex size-11 flex-none items-center justify-center rounded-control text-quiet hover:bg-raised hover:text-text disabled:text-thumb", className);
  const body = <Icon name={icon} size={20} />;
  return href ? (
    <Link href={href} aria-label={label} title={label} className={classes}>
      {body}
    </Link>
  ) : (
    <button type="button" aria-label={label} title={label} className={classes} {...rest}>
      {body}
    </button>
  );
}
