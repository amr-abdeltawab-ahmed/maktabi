import Link from "next/link";
import type { ReactNode } from "react";
import { OverlayButton } from "@/components/shell/OverlayButton";
import { Icon } from "@/components/ui/Icon";
import { Picture } from "@/components/ui/Picture";
import { getContent } from "@/lib/content";
import { techName } from "@/lib/skills";

export function TabletCards() {
  const content = getContent();
  return (
    <section aria-label="Start here" className="hidden flex-col gap-4 px-8 pb-28 tab:flex">
      <p className="text-xl leading-7 font-semibold">{content.site.room.tabletGreeting}</p>
      <div className="grid grid-cols-3 gap-4">
        {content.projects.filter((p) => p.featured).slice(0, 3).map((p) => (
          <Link key={p.slug} href={`/projects/${p.slug}/`} className="flex flex-col gap-2 text-text hover:text-text">
            {p.cover && <Picture name={p.cover} alt="" sizes="33vw" className="h-35 w-full rounded-image object-cover object-top" />}
            <b className="text-[17px] leading-[23px]">{p.shortTitle ?? p.title}</b>
            <span className="text-ui text-quiet">{p.tech.slice(0, 3).map((t) => techName(content, t)).join(", ")}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

function Row({ href, lead, title, text }: { href: string; lead: ReactNode; title: string; text: string }) {
  return (
    <Link href={href} className="flex items-center gap-3 border-t border-line py-2 text-text hover:text-text">
      {lead}
      <span className="flex min-w-0 flex-1 flex-col">
        <b className="leading-[22px]">{title}</b>
        <span className="text-sm text-quiet">{text}</span>
      </span>
      <Icon name="next" className="text-quiet" />
    </Link>
  );
}

export function PhoneStart() {
  const content = getContent();
  const { room } = content.site;
  const featured = content.projects.find((p) => p.featured);
  const current = content.experience.filter((r) => !r.to);
  return (
    <section aria-label="Start here" className="hidden flex-col px-4 pb-22 phone:flex">
      <p className="mb-2">{room.phoneGreeting}</p>
      {featured && (
        <Row href={`/projects/${featured.slug}/`} title={featured.title} text={featured.blurb ?? featured.summary}
          lead={featured.cover && <Picture name={featured.cover} alt="" sizes="64px" className="h-12 w-16 rounded-tag object-cover" />} />
      )}
      {current.length > 0 && (
        <Row href="/experience/" title={current.map((r) => r.company).join(", ")} text={room.currentWork}
          lead={<span className="flex h-12 w-16 items-center justify-center rounded-tag bg-raised text-accent"><Icon name="briefcase" size={22} /></span>} />
      )}
      <OverlayButton overlay="terminal" variant="quiet" icon="terminal" className="justify-start rounded-none border-t border-t-line px-0! text-signal!">
        {room.terminalLink}
      </OverlayButton>
    </section>
  );
}
