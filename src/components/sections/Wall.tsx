"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { cx } from "@/components/ui/cx";
import { Dialog } from "@/components/ui/Dialog";
import { Icon } from "@/components/ui/Icon";
import { IconButton } from "@/components/ui/IconButton";
import { Picture } from "@/components/ui/Picture";
import { RichText } from "@/components/ui/RichText";
import { EmptyState } from "@/components/ui/States";
import type { Achievement } from "@/lib/schema";
import { isFilled } from "@/lib/text";
import { useHash } from "@/lib/useHash";
import { InStage } from "@/office/InStage";

const link = "flex min-h-11 items-center gap-1.5 self-start text-ui font-semibold text-signal underline";
// The picture has six frames. Anything more is listed under the card.
const frames = 6;

function Action({ item, onOpen }: { item: Achievement; onOpen: (slug: string) => void }) {
  const body = (
    <>
      {item.action.label} <Icon name="next" size={15} />
    </>
  );
  return item.certificate ? (
    <button type="button" className={cx("js-only", link)} onClick={() => onOpen(item.slug)}>{body}</button>
  ) : (
    <Link href={item.action.href} className={link}>{body}</Link>
  );
}

function Summary({ item, onOpen }: { item: Achievement; onOpen: (slug: string) => void }) {
  return (
    <>
      <h2 className="text-[22px] leading-7 font-bold">
        <RichText>{item.title}</RichText>
      </h2>
      <p className="text-ui leading-[22px] text-accent">
        <RichText>{item.subtitle}</RichText>
      </p>
      <p className="text-quiet">
        <RichText>{item.text}</RichText>
      </p>
      <Action item={item} onOpen={onOpen} />
    </>
  );
}

export function Wall({ items }: { items: Achievement[] }) {
  const [selected, setSelected] = useState(items[0]?.slug);
  const [open, setOpen] = useState<string | null>(null);
  const current = items.find((a) => a.slug === selected);
  const certificates = items.filter((a) => a.certificate);
  const shown = certificates.find((a) => a.slug === open);
  const step = (by: number) => setOpen(certificates[(certificates.indexOf(shown!) + by + certificates.length) % certificates.length].slug);

  // A link such as /achievements#icpc-ecpc-2023 picks that one and opens its certificate.
  useHash((hash, back) => {
    const found = items.find((a) => a.slug === hash);
    if (found) setSelected(found.slug);
    if (found?.certificate) setOpen(found.slug);
    else if (back) setOpen(null);
  });
  // The hash goes with the dialog, so that picking the same one again is a change.
  const close = () => {
    setOpen(null);
    if (location.hash) history.replaceState(null, "", location.pathname);
  };

  if (!current) return <EmptyState title="The wall is still empty" text="Nothing listed yet." />;
  return (
    <>
      <InStage x={0} y={0} w={100} h={100} className="pointer-events-none! hidden desk:block">
        {items.slice(0, frames).map(({ slug, frame }) => (
          <button key={slug} type="button" data-time="day" aria-pressed={slug === selected} onClick={() => setSelected(slug)}
            className="pointer-events-auto absolute flex flex-col items-center justify-center gap-1.5 overflow-hidden rounded-tag p-4 text-center text-text aria-pressed:outline-2 aria-pressed:outline-lamp"
            style={{ left: `${frame.x}%`, top: `${frame.y}%`, width: `${frame.w}%`, height: `${frame.h}%` }}>
            <span className="text-xl leading-[26px] font-bold">
              <RichText>{frame.title}</RichText>
            </span>
            <span className="text-ui leading-[21px]">
              <RichText>{frame.text}</RichText>
            </span>
          </button>
        ))}
      </InStage>
      <section aria-live="polite" className="absolute right-6 bottom-6 z-(--layer-panel) hidden max-h-[calc(100dvh-48px)] w-[400px] flex-col gap-2.5 overflow-y-auto rounded-panel border border-line bg-glass p-6 shadow-panel desk:flex">
        <Summary item={current} onOpen={setOpen} />
        {items.length > frames && (
          <ul aria-label="More achievements" className="border-t border-line">
            {items.slice(frames).map((item) => (
              <li key={item.slug}>
                <button type="button" aria-pressed={item.slug === selected} onClick={() => setSelected(item.slug)}
                  className="min-h-11 w-full border-b border-line text-left text-ui hover:bg-raised aria-pressed:text-accent">
                  <RichText>{item.title}</RichText>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
      <ul className="flex flex-col gap-3 desk:hidden tab:grid tab:grid-cols-2 phone:-mx-5 phone:snap-x phone:snap-mandatory phone:scroll-px-5 phone:flex-row phone:overflow-x-auto phone:px-5 phone:pb-2">
        {items.map((item) => (
          <li key={item.slug} className="flex min-w-0 flex-col gap-2.5 rounded-panel border border-line bg-panel p-5 phone:w-[82%] phone:flex-none phone:snap-start">
            <Summary item={item} onOpen={setOpen} />
          </li>
        ))}
      </ul>
      <Dialog open={!!shown} onClose={close} label={`${shown?.title} certificate`} className="max-w-[min(1000px,calc(100vw-32px))]!">
        {shown?.certificate && (
          <div className="flex h-[min(720px,calc(100dvh-34px))] overflow-hidden bg-panel phone:h-auto phone:flex-col phone:overflow-visible">
            <div className="flex min-w-0 flex-1 bg-ground p-8 phone:flex-none phone:p-4 land:p-4">
              {shown.certificate.image ? (
                <Picture name={shown.certificate.image} alt={`${shown.title} certificate`} sizes="600px" className="size-full object-contain" />
              ) : (
                <div data-time="day" className="flex size-full items-center justify-center rounded-[4px] bg-raised text-quiet phone:aspect-[4/3]">Picture not added</div>
              )}
            </div>
            <div className="flex w-[380px] flex-none flex-col gap-4 overflow-y-auto border-l border-line p-7 phone:w-auto phone:border-t phone:border-l-0 phone:p-5 land:w-1/2 land:gap-2 land:p-4">
              <div className="flex items-start justify-between gap-2">
                <h2 className="text-[26px] leading-8 font-extrabold">
                  <RichText>{shown.title}</RichText>
                </h2>
                <IconButton icon="close" label="Close certificate" onClick={close} />
              </div>
              <dl>
                {shown.certificate.facts.filter((f) => isFilled(f.value)).map((fact) => (
                  <div key={fact.label} className="flex justify-between gap-3 border-t border-line py-2.5">
                    <dt className="text-quiet">{fact.label}</dt>
                    <dd className="text-right font-semibold">
                      <RichText>{fact.value}</RichText>
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="text-quiet">
                <RichText>{shown.certificate.text}</RichText>
              </p>
              <div className="mt-auto flex flex-col gap-2">
                {shown.certificate.url && (
                  <Button href={shown.certificate.url} variant="main" icon="external" target="_blank" rel="noopener">
                    Open original
                  </Button>
                )}
                {certificates.length > 1 && (
                  <div className="flex gap-2">
                    <Button icon="back" className="flex-1" onClick={() => step(-1)}>Previous</Button>
                    <Button icon="next" className="flex-1" onClick={() => step(1)}>Next</Button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </Dialog>
    </>
  );
}
