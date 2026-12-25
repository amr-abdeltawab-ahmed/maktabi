import Link from "next/link";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cx } from "./cx";
import { Icon, type IconName } from "./Icon";

const variants = {
  main: "bg-lamp text-on-lamp border-lamp hover:bg-lamp-hover hover:text-on-lamp active:bg-lamp-press font-bold",
  secondary: "text-text border-line hover:bg-raised hover:border-line-strong hover:text-text active:border-text",
  code: "text-signal border-signal-line hover:bg-signal/15 hover:text-signal active:bg-signal/10",
  quiet: "text-quiet border-transparent hover:bg-raised hover:text-text active:bg-panel",
};

export type ButtonProps = {
  variant?: keyof typeof variants;
  icon?: IconName;
  iconAfter?: IconName;
  large?: boolean;
  /** Solid surface, for buttons that sit on the picture. */
  glass?: boolean;
  href?: string;
  children: ReactNode;
} & Omit<ComponentPropsWithoutRef<"button"> & ComponentPropsWithoutRef<"a">, "href" | "children">;

export function Button({ variant = "secondary", icon, iconAfter, large, glass, href, className, children, ...rest }: ButtonProps) {
  const classes = cx(
    "inline-flex items-center justify-center gap-2 rounded-control border px-4 whitespace-nowrap font-semibold",
    large ? "min-h-12 text-base" : "min-h-11 text-ui",
    variants[variant],
    glass && variant !== "main" && "bg-glass",
    className,
  );
  const body = (
    <>
      {icon && <Icon name={icon} />}
      <span>{children}</span>
      {iconAfter && <Icon name={iconAfter} />}
    </>
  );
  if (!href) {
    return (
      <button type="button" className={classes} {...rest}>
        {body}
      </button>
    );
  }
  const Tag = href.startsWith("/") && !rest.download ? Link : "a";
  return (
    <Tag href={href} className={classes} {...rest}>
      {body}
    </Tag>
  );
}
