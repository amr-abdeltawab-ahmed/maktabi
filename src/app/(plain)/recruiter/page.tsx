import Link from "next/link";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { CvButton } from "@/components/ui/CvButton";
import { Icon } from "@/components/ui/Icon";
import { IconButton } from "@/components/ui/IconButton";
import { Picture } from "@/components/ui/Picture";
import { RichText } from "@/components/ui/RichText";
import { getContent } from "@/lib/content";
import { techName } from "@/lib/skills";
import { isFilled, period } from "@/lib/text";

export function generateMetadata() {
  const { site, profile } = getContent();
  const { title } = site.pages.recruiter;
  return { title, description: profile.summary, alternates: { canonical: "/recruiter/" } };
}

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="flex flex-wrap gap-6 border-t border-line py-8 phone:flex-col phone:gap-3 phone:py-4 print:block print:py-3">
      <h2 className="flex-[1_1_200px] text-[22px] leading-7 font-bold phone:flex-none phone:text-xl print:mb-2 print:break-after-avoid print:text-lg">{title}</h2>
      <div className="flex min-w-0 max-w-215 flex-[999_1_520px] flex-col gap-5 phone:flex-none phone:gap-3 print:gap-3">{children}</div>
    </section>
  );
}

const link = "flex min-h-11 items-center font-semibold underline";

export default function Page() {
  const content = getContent();
  const { profile, experience, projects, achievements } = content;
  const names = (ids: string[]) => ids.map((id) => techName(content, id)).join(", ");
  const jobs = experience.filter((r) => r.type !== "education");
  const education = experience.filter((r) => r.type === "education");
  const featured = projects.filter((p) => p.featured);
  const shown = featured.length ? featured : projects.slice(0, 3);
  const skills = content.skills.groups
    .map((g) => ({ name: g.name, list: names(g.rows.flatMap((r) => r.skills ?? [])) }))
    .filter((g) => g.list);
  const awards = achievements.filter((a) => a.certificate);
  const anchors = [["experience", "Experience"], ["projects", "Projects"], ["skills", "Skills"], ["education", "Education"]];
  const email = `mailto:${profile.email}`;

  return (
    <div data-time="day" className="min-h-dvh bg-ground text-text print:min-h-0 print:bg-transparent print:text-[13px] print:leading-5 print:[&_.border-dashed]:hidden">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-12 py-3 phone:px-2 phone:py-1 print:hidden">
        <Link href="/" className="flex min-h-11 items-center gap-2 text-ui font-semibold text-text hover:text-text phone:hidden">
          <Icon name="back" />
          Visit the office
        </Link>
        <IconButton href="/" icon="back" label="Back to the office" className="hidden! text-text! phone:inline-flex!" />
        <span className="hidden pr-2 text-ui font-semibold phone:block">{content.site.pages.recruiter.title}</span>
        <nav aria-label="On this page" className="flex flex-wrap gap-5 text-ui phone:hidden">
          {anchors.map(([id, label]) => (
            <a key={id} href={`#${id}`} className="flex min-h-11 items-center text-text underline hover:text-text">
              {label}
            </a>
          ))}
        </nav>
      </header>

      <main className="mx-auto w-full max-w-300 px-12 pb-12 phone:px-5 land:px-6 print:max-w-none print:p-0">
        <div className="flex flex-wrap items-center gap-8 py-10 phone:gap-4 phone:py-5 print:pt-0 print:pb-3">
          <Picture name={profile.portrait} alt={profile.portraitAlt} sizes="132px" className="h-40 w-33 flex-none rounded-image object-cover phone:h-25 phone:w-21 print:hidden" />
          <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-2 phone:contents print:basis-full">
            <div className="phone:min-w-0 phone:flex-1">
              <h1 className="text-[44px] leading-12 font-extrabold tracking-[-1px] phone:text-[28px] phone:leading-8 print:text-3xl">{profile.name}</h1>
              <p className="hidden text-quiet phone:block print:block print:font-semibold">{`${profile.title}, ${profile.city}`}</p>
            </div>
            <p className="text-xl leading-7 phone:w-full phone:text-[17px] phone:leading-[25px] print:text-[13px] print:leading-5">
              <RichText>{profile.summary}</RichText>
            </p>
            <p className="text-quiet phone:hidden print:hidden">{profile.location}</p>
            <p className="hidden break-words print:block">
              {[profile.location, profile.email, ...profile.links.map((l) => l.url.replace(/^https?:\/\/(www\.)?/, ""))].join(" | ")}
            </p>
          </div>
          <div className="flex w-60 flex-col gap-2.5 phone:w-full phone:flex-row phone:gap-2 print:hidden">
            <CvButton cv={profile.cv} variant="main" large className={`phone:flex-1 ${profile.cv ? "" : "js-only"}`} />
            <Button href={email} icon="mail" large className="border-line-strong! phone:flex-1">
              Email me
            </Button>
            <div className="flex justify-center gap-6 text-ui phone:hidden">
              {profile.links.map((l) => (
                <a key={l.id} href={l.url} className={link}>
                  {l.label}
                </a>
              ))}
            </div>
          </div>
        </div>

        <Section id="experience" title="Experience">
          {jobs.map((role) => (
            <article key={role.id} className="flex flex-col gap-1.5 phone:gap-0 print:break-inside-avoid print:gap-0.5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-[19px] leading-[26px] font-bold phone:text-base phone:leading-[23px] print:text-sm">
                  {role.company}
                  <span className="font-medium phone:hidden">, {role.role}</span>
                  {role.type !== "self-employed" && <span className="font-medium phone:font-bold">, {role.type.replace("-", " ")}</span>}
                </h3>
                <span className="font-mono text-sm text-quiet phone:hidden print:text-xs">{period(role.from, role.to)}</span>
              </div>
              <ul className="list-disc pl-5 phone:hidden">
                {role.work.filter((w) => isFilled(w)).map((w) => (
                  <li key={w} className="py-0.5 print:py-0">
                    <RichText>{w}</RichText>
                  </li>
                ))}
              </ul>
              <p className="hidden text-ui leading-[22px] text-quiet phone:block">
                {period(role.from, role.to)}. <RichText>{role.summary}</RichText>
              </p>
              <p className="font-mono text-sm leading-[21px] text-signal phone:hidden print:text-xs">{names(role.tech)}</p>
            </article>
          ))}
        </Section>

        <Section id="projects" title="Projects">
          {shown.map((p) => (
            <article key={p.slug} className="flex gap-5 print:break-inside-avoid">
              {p.cover && <Picture name={p.cover} alt="" sizes="200px" className="h-32 w-50 flex-none rounded-control object-cover phone:hidden print:hidden" />}
              <div className="flex min-w-0 flex-col items-start gap-1 phone:gap-0 print:gap-0">
                <h3 className="text-[19px] leading-[26px] font-bold phone:text-base phone:leading-[23px] print:text-sm">
                  <Link href={`/projects/${p.slug}/`} className="text-text hover:text-text">{p.shortTitle && p.title.length > 30 ? p.shortTitle : p.title}</Link>
                </h3>
                <p className="phone:hidden">
                  <RichText>{p.description ?? p.summary}</RichText>
                </p>
                <p className="font-mono text-sm text-signal phone:font-sans phone:text-ui phone:leading-[22px] phone:text-quiet print:text-xs">{names(p.tech.slice(0, 4))}</p>
                <div className="flex gap-5 phone:hidden print:hidden">
                  <Link href={`/projects/${p.slug}/`} className={link}>
                    Read the case study
                  </Link>
                  {p.links.repo && (
                    <a href={p.links.repo} className={link}>
                      View code
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </Section>

        <Section id="skills" title="Skills">
          <dl className="flex flex-col gap-3 print:gap-1">
            {skills.map((group) => (
              <div key={group.name} className="flex gap-4 phone:flex-col phone:gap-0">
                <dt className="w-40 flex-none font-bold">{group.name}</dt>
                <dd className="min-w-0 phone:text-ui phone:text-quiet">{group.list}</dd>
              </div>
            ))}
          </dl>
        </Section>

        <Section id="education" title="Education">
          {education.map((role) => (
            <p key={role.id}>
              <b>{role.role}</b>, {role.company}
              {role.work[0] && isFilled(role.work[0]) && <span className="phone:hidden">, {role.work[0]}</span>}. {role.from.slice(0, 4)} to {role.to?.slice(0, 4) ?? "now"}.
            </p>
          ))}
        </Section>

        {awards.length > 0 && (
          <Section id="recognition" title="Recognition">
            {awards.map((a) => (
              <p key={a.slug}>
                <b>{a.title}</b>, {a.subtitle}.{" "}
                {a.certificate!.url && (
                  <a href={a.certificate!.url} className="inline-block underline print:hidden">
                    Certificate
                  </a>
                )}
              </p>
            ))}
          </Section>
        )}

        <div className="hidden gap-6 phone:flex print:hidden">
          {profile.links.map((l) => (
            <a key={l.id} href={l.url} className={link}>
              {l.label}
            </a>
          ))}
        </div>
      </main>
    </div>
  );
}
