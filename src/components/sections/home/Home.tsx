import Link from "next/link";
import { Controls } from "@/components/shell/Controls";
import { OverlayButton } from "@/components/shell/OverlayButton";
import { Button } from "@/components/ui/Button";
import { getContent } from "@/lib/content";
import { Fallback } from "./Fallback";
import { HomeStates } from "./HomeStates";
import { LabelsToggle } from "./LabelsToggle";
import { TabletCards, PhoneStart } from "./StartHere";

export function Home() {
  const { profile, site } = getContent();
  return (
    <>
      <header className="room-title absolute top-7 left-[calc(var(--rail)+32px)] z-(--layer-panel) flex flex-col gap-1 wide:top-8 wide:left-[calc(var(--rail)+36px)] tab:top-6 tab:left-8 phone:top-3.5 phone:left-4 phone:gap-0 land:top-4 land:left-18 land:w-[170px] land:gap-3">
        <h1 className="text-title wide:text-4xl wide:leading-[42px] wide:tracking-[-0.8px] phone:text-[22px] phone:leading-7 phone:tracking-[-0.3px] land:text-xl land:leading-[25px]">{profile.name}</h1>
        <p className="text-base leading-[22px] text-quiet wide:text-lg wide:leading-[26px] phone:text-ui land:text-ui">
          <span className="land:hidden">
            {profile.role}, {profile.city}
          </span>
          <span className="hidden land:inline">{profile.role}</span>
        </p>
        <Button href="/recruiter/" variant="main" icon="bolt" className="hidden! land:inline-flex!">
          Recruiter
        </Button>
      </header>

      <div className="absolute top-6 right-6 z-(--layer-panel) flex items-center gap-3 tab:gap-2 phone:top-3.5 phone:right-3 land:hidden">
        <OverlayButton overlay="search" glass icon="search" className="w-75 justify-start! gap-3 font-normal! text-quiet! tab:hidden! phone:hidden!">
          <span className="flex w-60 justify-between">
            Search projects, skills <span className="font-mono text-sm">Ctrl K</span>
          </span>
        </OverlayButton>
        <OverlayButton overlay="search" icon="search" className="hidden! tab:inline-flex!">
          Search
        </OverlayButton>
        <Button href="/recruiter/" variant="main" icon="bolt" className="phone:px-3">
          <span className="phone:hidden">Recruiter view</span>
          <span className="hidden phone:inline">Recruiter</span>
        </Button>
      </div>

      <Controls className="absolute right-6 bottom-6 z-(--layer-panel) tab:hidden phone:top-19 phone:right-3 phone:bottom-auto land:hidden" />

      <div className="absolute bottom-7 left-[calc(var(--rail)+32px)] z-(--layer-panel) hidden max-w-105 flex-col gap-3 desk:flex [body:has([data-home-card])_&]:invisible">
        <p>{site.room.greeting}</p>
        <div className="flex items-center gap-3">
          <LabelsToggle />
          <OverlayButton overlay="terminal" variant="code" glass icon="terminal">
            Terminal
          </OverlayButton>
        </div>
      </div>

      <Fallback />
      <HomeStates />
      <TabletCards />
      <PhoneStart />
      <noscript>
        <p className="px-4 py-2 text-sm text-quiet desk:hidden">
          <Link href="/projects/">Projects</Link> and every section work without JavaScript.
        </p>
      </noscript>
    </>
  );
}
