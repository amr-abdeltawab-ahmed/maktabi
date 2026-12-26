import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Picture } from "@/components/ui/Picture";
import { RichText } from "@/components/ui/RichText";
import { SidePanel } from "@/components/ui/SidePanel";
import { getContent } from "@/lib/content";
import { isFilled } from "@/lib/text";

// On a phone everything beyond the first screen waits behind "Read all".
const later = "phone:hidden phone:group-has-[#more:target]:block";

function Topic({ title, text, className }: { title: string; text?: string; className?: string }) {
  if (!text || !isFilled(text)) return null;
  return (
    <div className={`flex flex-col gap-2 ${className ?? ""}`}>
      <h2 className="text-base leading-[22px] font-bold">{title}</h2>
      <p className="text-ui leading-[23px] text-quiet tab:text-base tab:leading-[25px]">
        <RichText>{text}</RichText>
      </p>
    </div>
  );
}

export function AboutView() {
  const { profile } = getContent();
  const { about } = profile;
  const facts = [["Based in", profile.location], ["Availability", profile.availability ?? ""]].filter(([, value]) => isFilled(value));
  const role = `${profile.title} in ${profile.city}`;
  return (
    <SidePanel label="About me" phone="sheet" className="group phone:flex phone:flex-col">
      <div id="more" className="flex flex-col gap-5 tab:gap-6 phone:gap-4 phone:pb-3 land:gap-3">
        <div className="flex items-center gap-5 phone:gap-4">
          <Picture name={profile.portrait} alt={profile.portraitAlt} sizes="112px" className="h-35 w-28 flex-none rounded-image object-cover tab:hidden phone:h-23 phone:w-19 phone:rounded-control land:hidden" />
          <div className="flex flex-col gap-1.5 phone:gap-0">
            <h1 className="text-title tab:text-[40px] tab:leading-[46px] tab:tracking-[-1px] phone:text-2xl phone:leading-[30px] land:text-2xl land:leading-[30px]">{about.greeting}</h1>
            <p className="hidden text-ui leading-[22px] text-quiet phone:block">{role}</p>
            <p className="leading-6 text-quiet tab:hidden phone:hidden land:hidden">
              {about.intro} {about.invite}
            </p>
          </div>
        </div>
        <p className="hidden tab:block tab:text-[19px] tab:leading-[29px] phone:block land:block">
          {about.intro}
          <span className="hidden phone:inline phone:group-has-[#more:target]:hidden"> {about.storyShort}</span>
        </p>
        <p className="hidden text-quiet land:block">{about.storyShort}</p>

        <Topic title="How I got here" text={about.story} className={`tab:hidden land:hidden! ${later}`} />
        <p className="hidden text-quiet phone:block phone:group-has-[#more:target]:hidden">
          <RichText>{about.howIWork}</RichText>
        </p>
        <div className={`grid grid-cols-2 gap-6 tab:gap-8 phone:grid-cols-1 phone:gap-4 land:hidden ${later} phone:group-has-[#more:target]:grid`}>
          <Topic title="How I got here" text={about.storyShort} className="hidden tab:flex" />
          <Topic title="How I work" text={about.howIWork} />
          <Topic title="Where I am heading" text={about.heading} className="tab:hidden" />
          <Topic title="Technical interests" text={about.interests} />
          <Topic title="Away from the keyboard" text={about.away} />
        </div>
        <dl className={`border-t border-line land:hidden ${later}`}>
          {facts.map(([term, value]) => (
            <div key={term} className="flex justify-between gap-4 border-b border-line py-2.5 text-ui leading-[22px] tab:py-3 tab:text-base">
              <dt className="text-quiet">{term}</dt>
              <dd className="text-right font-semibold">
                <RichText>{value}</RichText>
              </dd>
            </div>
          ))}
        </dl>
        <div className={`flex flex-wrap gap-5 tab:hidden land:hidden ${later} phone:group-has-[#more:target]:flex`}>
          {profile.links.map((link) => (
            <a key={link.id} href={link.url} className="flex min-h-11 items-center gap-1.5 text-ui font-semibold underline">
              {link.label}
              <Icon name="external" size={15} />
            </a>
          ))}
          <Link href="/desk/" className="flex min-h-11 items-center gap-1.5 text-ui font-semibold text-accent underline hover:text-accent">
            See what is on my desk <Icon name="next" size={15} />
          </Link>
        </div>
        <div className="hidden gap-3 tab:flex land:flex land:gap-2">
          <Button href="/experience/" variant="main" className="land:hidden!">
            Career
          </Button>
          <Button href="/experience/" className="hidden! land:inline-flex!">
            Career
          </Button>
          <Button href="/contact/" className="land:hidden!">Contact</Button>
          <Button href="/skills/" className="hidden! land:inline-flex!">Skills</Button>
        </div>
      </div>
      <div className="sticky -bottom-3 mt-auto hidden gap-2 bg-panel py-3 phone:flex phone:group-has-[#more:target]:hidden">
        <Button href="#more" variant="main" large className="flex-1">
          Read all
        </Button>
        <Button href="/skills/" large className="flex-1">
          Next: Skills
        </Button>
      </div>
    </SidePanel>
  );
}
