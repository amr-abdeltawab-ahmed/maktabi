"use client";

import { useRouter } from "next/navigation";
import { useOfficeData } from "@/components/shell/OfficeData";
import { Button } from "@/components/ui/Button";
import { IconButton } from "@/components/ui/IconButton";
import { Kbd } from "@/components/ui/Tag";
import { useStore } from "@/store";

const hints = [["Tab", "next lamp"], ["L", "all labels"], ["Ctrl K", "search"]];
const place = "fixed z-(--layer-toast) border border-line bg-glass shadow-panel desk:bottom-7 desk:left-[calc(var(--rail)+32px)] tab:bottom-24 tab:left-8 phone:inset-x-3 phone:bottom-20 land:right-3 land:bottom-3 land:left-auto";

/** The first visit card, and the way back to what was being read. */
export function HomeStates() {
  const { messages } = useOfficeData();
  const router = useRouter();
  const { hydrated, introSeen, resume, roomOff, roomRetries, set } = useStore();
  if (!hydrated) return null;

  if (!introSeen)
    return (
      <section data-home-card aria-labelledby="intro-title" className={`${place} flex w-110 flex-col gap-4 rounded-panel p-6 phone:w-auto phone:gap-3 phone:p-4 land:w-100 land:gap-2 land:p-4`}>
        <h2 id="intro-title" className="text-2xl leading-[30px] font-bold phone:text-xl phone:leading-6 land:text-lg land:leading-6">{messages.introTitle}</h2>
        <p className="text-quiet phone:text-ui land:text-ui">{messages.introText}</p>
        <div className="flex flex-wrap items-center gap-4 text-ui text-quiet phone:hidden land:hidden">
          {hints.map(([key, what]) => (
            <span key={key} className="flex items-center gap-2">
              <Kbd>{key}</Kbd>
              {what}
            </span>
          ))}
        </div>
        <div className="flex flex-wrap gap-3">
          <Button variant="main" onClick={() => { set({ introSeen: true }); router.push("/projects/"); }}>{messages.introPrimary}</Button>
          <Button onClick={() => set({ introSeen: true })}>{messages.introSkip}</Button>
        </div>
      </section>
    );

  if (roomOff) {
    const off = roomOff === "no-webgl";
    return (
      <section data-home-card aria-labelledby="room-off" className={`${place} flex w-110 flex-col items-start gap-2 rounded-panel p-5 phone:w-auto land:w-100`}>
        <h2 id="room-off" className="text-lg leading-6 font-bold">{off ? messages.fallbackTitle : messages.saverTitle}</h2>
        <p className="mb-2 text-ui leading-[22px] text-quiet">{off ? messages.fallbackText : messages.saverText}</p>
        {off ? (
          <Button icon="reset" onClick={() => set({ roomRetries: roomRetries + 1 })}>{messages.fallbackRetry}</Button>
        ) : (
          <Button onClick={() => set({ graphics: "auto" })}>{messages.saverLoad}</Button>
        )}
      </section>
    );
  }

  if (!resume) return null;
  return (
    <div data-home-card role="status" className={`${place} flex items-center gap-4 rounded-[12px] py-2 pr-2 pl-5 phone:gap-2 phone:pl-4`}>
      <span className="min-w-0 phone:flex-1 phone:text-ui">
        {messages.welcomeBack} <b>{resume.title}</b>.
      </span>
      <Button variant="code" href={resume.href} onClick={() => set({ resume: null })}>Continue</Button>
      <IconButton icon="close" label="Dismiss" onClick={() => set({ resume: null })} />
    </div>
  );
}
