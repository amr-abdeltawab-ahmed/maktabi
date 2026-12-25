"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import { create } from "zustand";
import { useOfficeData } from "@/components/shell/OfficeData";
import { cx } from "@/components/ui/cx";
import { complete, run, type Line } from "@/lib/commands";
import { play } from "@/lib/sound";
import { isDay, useStore } from "@/store";

// Shared, so the floating window and the workstation show the same session until reload.
const useSession = create<{ log: { cmd: string; lines: Line[] }[]; history: string[] }>(() => ({ log: [], history: [] }));

const keys = ["help", "projects", "skills", "experience", "contact", "clear"];
const chip = "rounded-tag border border-line bg-raised font-mono text-sm leading-5 text-text";

function Value({ line, onFollow }: { line: Line; onFollow: () => void }) {
  if (!line.href) return <span className="min-w-0 break-words text-quiet">{line.b}</span>;
  const className = "min-w-0 break-words text-accent underline hover:text-lamp-hover";
  return line.href.startsWith("/") ? (
    <Link href={line.href} className={className} onClick={onFollow}>{line.b}</Link>
  ) : (
    <a href={line.href} className={className} target={line.href.startsWith("http") ? "_blank" : undefined} rel="noopener">{line.b}</a>
  );
}

export function TerminalBody({ className, autoFocus }: { className?: string; autoFocus?: boolean }) {
  const data = useOfficeData();
  const router = useRouter();
  const { log, history } = useSession();
  const [value, setValue] = useState("");
  const [back, setBack] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const suggestions = complete(value, data);
  const prompt = (
    <>
      <span className="text-signal">{data.prompt}</span> <span className="text-muted">~ $</span>
    </>
  );

  useEffect(() => {
    if (autoFocus) input.current?.focus();
  }, [autoFocus]);
  useEffect(() => {
    screen.current!.scrollTop = screen.current!.scrollHeight;
  }, [log]);

  const close = () => {
    const { overlay, set } = useStore.getState();
    if (overlay === "terminal") set({ overlay: null });
  };

  function submit(raw: string) {
    const cmd = raw.trim();
    setValue("");
    setBack(0);
    if (!cmd) return;
    const { time, overlay, set } = useStore.getState();
    const { lines, action } = run(cmd, { ...data, day: isDay(time) });
    useSession.setState({ history: [...history, cmd], log: action?.type === "clear" ? [] : [...log, { cmd, lines }].slice(-30) });
    if (action?.type === "theme") set({ time: action.time });
    if (action?.type === "go") {
      close();
      router.push(action.href);
    }
    if (action?.type === "close") {
      if (overlay === "terminal") close();
      else router.push("/");
    }
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key.length === 1 || e.key === "Enter" || e.key === "Backspace") play("key");
    if (e.key === "Enter") submit(value);
    else if (e.key === "Tab" && !e.shiftKey && suggestions.length) {
      e.preventDefault();
      setValue(suggestions[0]);
    } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      const next = Math.max(0, Math.min(history.length, back + (e.key === "ArrowUp" ? 1 : -1)));
      setBack(next);
      setValue(next ? history[history.length - next] : "");
    }
  }

  const focusInput = (e: MouseEvent) => {
    if (!(e.target as HTMLElement).closest("a, button") && !getSelection()?.toString()) input.current?.focus();
  };

  return (
    <div className={cx("@container flex min-h-0 flex-col font-mono text-base leading-6 phone:text-sm phone:leading-[22px]", className)}>
      <div ref={screen} onClick={focusInput} className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto px-6 py-4 phone:px-4">
        <div role="log" aria-label="Terminal output" className="flex flex-col gap-1">
          {!log.length && <p className="mb-2 text-muted">Type help to see what works.</p>}
          {log.map((entry, i) => (
            <div key={i} className="mb-2 flex flex-col gap-0.5">
              <div>
                {prompt} {entry.cmd}
              </div>
              {entry.lines.map((line, j) => (
                <div key={j} className="flex gap-4">
                  <span className={cx("min-w-0 flex-none @min-[340px]:min-w-37.5 @min-[700px]:min-w-52.5", line.error && "text-error")}>{line.a}</span>
                  <Value line={line} onFollow={close} />
                </div>
              ))}
            </div>
          ))}
        </div>
        <label className="flex items-center gap-2">
          <span className="flex-none whitespace-nowrap">{prompt}</span>
          <input ref={input} value={value} onChange={(e) => setValue(e.target.value)} onKeyDown={onKeyDown} aria-label="Terminal command"
            autoComplete="off" autoCapitalize="off" spellCheck={false} className="h-8 min-w-0 flex-1 border-0 bg-transparent text-text caret-lamp outline-none" />
        </label>
      </div>
      {suggestions.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 border-t border-line px-6 py-2 text-sm leading-5 phone:px-4">
          <span className="text-muted">Tab</span>
          {suggestions.map((s) => (
            <button key={s} type="button" className={cx(chip, "min-h-8 px-2")} onClick={() => { setValue(s); input.current?.focus(); }}>{s}</button>
          ))}
        </div>
      )}
      <div role="group" aria-label="Common commands" className="hidden flex-wrap gap-2 border-t border-line p-4 phone:flex">
        {keys.map((key) => (
          <button key={key} type="button" className={cx(chip, "min-h-11 rounded-control px-3")} onClick={() => submit(key)}>{key}</button>
        ))}
      </div>
    </div>
  );
}
