"use client";

import { Button } from "./Button";
import { Icon } from "./Icon";
import { IconButton } from "./IconButton";
import { dismiss, useToasts } from "./toast";

const tones = { success: ["check", "text-signal"], info: ["mute", "text-quiet"], error: ["alert", "text-error"] } as const;

export function Toaster() {
  const toasts = useToasts((s) => s.toasts);
  return (
    <div aria-live="polite" className="fixed inset-x-4 bottom-24 z-(--layer-toast) mx-auto flex max-w-xl flex-col gap-3 desk:left-[calc(var(--rail)+600px)]">
      {toasts.map((t) => {
        const [icon, color] = tones[t.tone ?? "success"];
        return (
          <div key={t.id} className="flex min-h-13 items-center gap-3 rounded-[12px] border border-line bg-glass pr-2 pl-4">
            <Icon name={icon} size={20} className={color} />
            <span className="min-w-0 flex-1 text-ui">{t.message}</span>
            {t.action && (
              <Button variant={t.tone === "info" ? "code" : "secondary"} onClick={t.action.onClick}>
                {t.action.label}
              </Button>
            )}
            <IconButton icon="close" label="Dismiss" onClick={() => dismiss(t.id)} />
          </div>
        );
      })}
    </div>
  );
}
