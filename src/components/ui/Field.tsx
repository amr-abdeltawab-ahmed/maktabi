import { useId, type ComponentPropsWithoutRef } from "react";
import { cx } from "./cx";
import { Icon } from "./Icon";

type Props = { label: string; error?: string; multiline?: boolean } & ComponentPropsWithoutRef<"input"> & ComponentPropsWithoutRef<"textarea">;

export function Field({ label, error, multiline, className, ...rest }: Props) {
  const id = useId();
  const Control = multiline ? "textarea" : "input";
  return (
    <div className={cx("flex flex-col gap-1.5", className)}>
      <label htmlFor={id} className="text-ui font-semibold">
        {label}
      </label>
      <Control id={id} aria-invalid={!!error} aria-describedby={error ? `${id}-error` : undefined}
        className={cx("block w-full rounded-control border bg-ground px-3 text-base text-text focus:border-signal", multiline ? "h-28 resize-none py-2.5" : "h-12", error ? "border-error" : "border-line-strong")}
        {...rest} />
      {error && (
        <p id={`${id}-error`} role="alert" className="flex items-center gap-1.5 text-sm text-error">
          <Icon name="alert" size={16} />
          {error}
        </p>
      )}
    </div>
  );
}
