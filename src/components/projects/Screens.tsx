"use client";

import { useState } from "react";
import { Dialog } from "@/components/ui/Dialog";
import { IconButton } from "@/components/ui/IconButton";
import { Picture } from "@/components/ui/Picture";
import type { Project } from "@/lib/schema";

const tile = "aspect-4/3 w-full overflow-hidden rounded-image bg-raised";

export function Screens({ screens }: { screens: NonNullable<Project["screens"]> }) {
  const images = screens.filter((s) => s.image);
  const [at, setAt] = useState<number | null>(null);
  const step = (by: number) => setAt((i) => (i! + by + images.length) % images.length);
  const current = at === null ? null : images[at];
  return (
    <>
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(200px,100%),1fr))] gap-3 phone:flex phone:snap-x phone:overflow-x-auto">
        {screens.map((screen) => (
          <li key={screen.title} className="phone:w-full phone:flex-none phone:snap-center">
            {screen.image ? (
              <button type="button" aria-label={`Enlarge: ${screen.title}`} onClick={() => setAt(images.indexOf(screen))} className={`${tile} block`}>
                <Picture name={screen.image} alt={screen.title} sizes="(max-width: 743px) 100vw, 280px" className="size-full object-cover" />
              </button>
            ) : (
              <div className={`${tile} flex items-center justify-center border border-dashed border-line-strong p-3 text-center text-ui text-quiet`}>{screen.title}</div>
            )}
          </li>
        ))}
      </ul>
      <Dialog open={!!current} onClose={() => setAt(null)} label={current?.title ?? "Screen"} className="max-w-[min(1100px,calc(100vw-32px))]!">
        {current && (
          <figure className="m-0 flex flex-col gap-2 p-3" onKeyDown={(e) => (e.key === "ArrowRight" ? step(1) : e.key === "ArrowLeft" ? step(-1) : null)}>
            <div className="flex justify-end">
              <IconButton icon="close" label="Close" onClick={() => setAt(null)} />
            </div>
            <Picture name={current.image!} alt={current.title} sizes="1100px" className="max-h-[70dvh] w-full object-contain" />
            <figcaption className="flex items-center justify-between gap-3">
              <IconButton icon="back" label="Previous screen" onClick={() => step(-1)} />
              <span className="text-center text-ui" aria-live="polite">{`${current.title}, ${at! + 1} of ${images.length}`}</span>
              <IconButton icon="next" label="Next screen" onClick={() => step(1)} />
            </figcaption>
          </figure>
        )}
      </Dialog>
    </>
  );
}
