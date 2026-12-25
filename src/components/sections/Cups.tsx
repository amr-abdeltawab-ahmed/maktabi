"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { cx } from "@/components/ui/cx";
import { RichText } from "@/components/ui/RichText";
import type { Cup } from "@/lib/schema";

export function Cups({ cups }: { cups: Cup[] }) {
  const [{ cup, sip }, set] = useState({ cup: 0, sip: 0 });
  const { lines } = cups[cup];
  return (
    <>
      <div role="group" aria-label="Choose a cup" className="flex flex-col">
        {cups.map((item, i) => (
          <button key={item.id} type="button" aria-pressed={i === cup} onClick={() => set({ cup: i, sip: 0 })}
            className="flex min-h-14 items-center justify-between gap-4 border-t border-line text-left hover:bg-raised phone:min-h-11 land:min-h-11">
            <span className={cx("text-[17px] leading-6 font-bold", i === cup && "text-accent")}>{item.name}</span>
            <span className="text-right text-ui leading-[22px] text-quiet">
              <RichText>{item.tagline}</RichText>
            </span>
          </button>
        ))}
      </div>
      <blockquote aria-live="polite" className="border-y border-line py-6 text-[22px] leading-8 font-semibold phone:py-3 phone:text-lg phone:leading-7 land:py-3 land:text-lg land:leading-7">
        <RichText>{lines[sip % lines.length]}</RichText>
      </blockquote>
      <Button className="js-only self-start" onClick={() => set({ cup, sip: sip + 1 })}>
        Another sip
      </Button>
    </>
  );
}
