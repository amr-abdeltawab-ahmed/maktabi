import Link from "next/link";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Screens } from "@/components/projects/Screens";
import { RememberRead } from "@/components/shell/RememberRead";
import { OverlayButton } from "@/components/shell/OverlayButton";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { IconButton } from "@/components/ui/IconButton";
import { imageSet, Picture } from "@/components/ui/Picture";
import { RichText } from "@/components/ui/RichText";
import { Tag } from "@/components/ui/Tag";
import { getContent } from "@/lib/content";
import { techName } from "@/lib/skills";
import { isFilled } from "@/lib/text";

type Props = { params: Promise<{ slug: string }> };

const find = async (params: Props["params"]) => {
  const { slug } = await params;
  return getContent().projects.find((p) => p.slug === slug)!;
};

export const dynamicParams = false;

export const generateStaticParams = () => getContent().projects.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, title, tagline, taglineShort, cover } = await find(params);
  const description = taglineShort ?? tagline;
  const url = `/projects/${slug}/`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: "article", title, description, url, images: [cover ? imageSet(cover).src : "/images/og.jpg"] },
  };
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-wrap gap-8 border-t border-line py-10 phone:flex-col phone:gap-2 phone:border-t-0 phone:py-3">
      <h2 className="flex-[1_1_240px] text-[26px] leading-8 font-bold tracking-[-0.3px] phone:flex-none phone:text-base phone:leading-[22px] phone:tracking-normal">{title}</h2>
      <div className="flex min-w-0 max-w-205 flex-[999_1_560px] flex-col gap-4 text-[17px] leading-[27px] text-quiet phone:flex-none phone:gap-2 phone:text-base phone:leading-[25px]">
        {children}
      </div>
    </section>
  );
}

const text = (value: string) => (
  <p>
    <RichText>{value}</RichText>
  </p>
);

export default async function Page({ params }: Props) {
  const project = await find(params);
  const content = getContent();
  const { projects } = content;
  const { title, links, cover, facts, architecture, features, decisions, screens, diagram } = project;
  const overview = project.overview ?? project.description ?? project.summary;
  const problem = [project.problem, project.problemNote].filter((value) => isFilled(value)) as string[];
  const filledFacts = facts?.filter((f) => isFilled(f.value)) ?? [];
  const filledDecisions = decisions?.filter((d) => isFilled(d.text)) ?? [];
  const related = project.related.map((slug) => projects.find((p) => p.slug === slug)!);
  const index = projects.indexOf(projects.find((p) => p.slug === project.slug)!);
  const neighbour = (step: number) => projects[(index + step + projects.length) % projects.length];
  const isPrivate = project.experience && !links.repo;
  const name = project.shortTitle ?? title;

  return (
    <div className="min-h-dvh overflow-x-hidden">
      <RememberRead href={`/projects/${project.slug}/`} title={name} />
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-12 py-4 phone:hidden land:px-6 land:py-2">
        <nav aria-label="Back" className="flex flex-wrap items-center gap-3">
          <Button href="/" icon="back">
            Office
          </Button>
          <Button href="/projects/" variant="quiet">
            All projects
          </Button>
        </nav>
        <div className="flex flex-wrap items-center gap-3">
          <OverlayButton overlay="search" variant="quiet" icon="search">
            Search
          </OverlayButton>
          <Button href="/recruiter/" variant="main" icon="bolt">
            Recruiter view
          </Button>
        </div>
      </header>
      <header className="hidden h-14 items-center gap-1 px-1 phone:flex">
        <IconButton href="/projects/" icon="back" label="All projects" className="text-text!" />
        <span aria-hidden="true" className="min-w-0 flex-1 truncate text-lg font-bold">
          {name}
        </span>
        <IconButton href="/recruiter/" icon="bolt" label="Recruiter view" />
      </header>

      <main className="mx-auto w-full max-w-320 px-12 pb-16 phone:px-5 phone:pb-6 land:px-6">
        <div className="flex flex-wrap items-center gap-12 pt-12 pb-10 phone:flex-col phone:items-stretch phone:gap-5 phone:pt-0 phone:pb-3">
          <div className="flex min-w-0 flex-[1_1_400px] flex-col items-start gap-5 phone:flex-none">
            <p className="leading-[22px] font-semibold text-accent phone:hidden">{project.eyebrow ?? project.kind}</p>
            <h1 className="text-[clamp(44px,6vw,72px)] leading-[1.02] font-extrabold tracking-[-2px] break-words phone:sr-only">{title}</h1>
            <p className="text-xl leading-[30px] text-quiet phone:text-lg phone:leading-[27px] phone:text-text">
              <span className={project.taglineShort ? "phone:hidden" : undefined}>
                <RichText>{project.tagline}</RichText>
              </span>
              {project.taglineShort && (
                <span className="hidden phone:inline">
                  <RichText>{project.taglineShort}</RichText>
                </span>
              )}
            </p>
            {(links.demo || links.repo) && (
              <div className="flex flex-wrap gap-3 phone:w-full phone:gap-2">
                {links.demo && (
                  <Button href={links.demo} variant="main" icon="external" className="phone:flex-1">
                    Live demo
                  </Button>
                )}
                {links.repo && (
                  <Button href={links.repo} variant="code" icon="branch" className="phone:flex-1">
                    Repository
                  </Button>
                )}
              </div>
            )}
            {isPrivate && (
              <p className="text-ui text-quiet">
                The code is private.{" "}
                <Link href="/experience/" className="inline-block py-3 font-semibold underline">
                  See the role
                </Link>
              </p>
            )}
          </div>
          {cover && (
            <figure className="m-0 flex min-w-0 flex-[1_1_480px] flex-col gap-2 phone:order-first phone:-mx-5 phone:flex-none">
              <Picture name={cover} alt={project.coverAlt ?? `Cover of ${title}`} sizes="(max-width: 743px) 100vw, 600px" className="aspect-16/10 w-full rounded-panel object-cover phone:h-[230px] phone:rounded-none" />
              {project.coverNote && <figcaption className="text-sm leading-5 text-muted phone:hidden">{project.coverNote}</figcaption>}
            </figure>
          )}
        </div>

        {filledFacts.length > 0 && (
          <dl className="grid grid-cols-[repeat(auto-fit,minmax(min(200px,100%),1fr))] gap-6 border-t border-line py-6 phone:grid-cols-2 phone:gap-4">
            {filledFacts.map((fact) => (
              <div key={fact.label} className="flex flex-col gap-1">
                <dt className="text-ui text-quiet">{fact.label}</dt>
                <dd className={fact.value.length > 20 ? "text-[17px] leading-6 font-semibold" : "text-[26px] leading-8 font-bold tabular-nums"}>
                  <RichText>{fact.value}</RichText>
                </dd>
              </div>
            ))}
          </dl>
        )}

        {isFilled(overview) && overview !== project.tagline && <Section title="Overview">{text(overview)}</Section>}
        {problem.length > 0 && <Section title="The problem">{problem.map((p) => <p key={p}><RichText>{p}</RichText></p>)}</Section>}
        {isFilled(project.solution) && <Section title="The solution">{text(project.solution!)}</Section>}
        {isFilled(project.myPart) && <Section title="My part">{text(project.myPart!)}</Section>}
        {(architecture?.length || diagram) && (
          <Section title="Architecture">
            {architecture && (
              <ol className="flex flex-wrap items-stretch gap-y-3 phone:flex-col phone:gap-0">
                {architecture.map((step, i) => (
                  <li key={step.name} className="flex flex-[1_1_130px] items-center phone:flex-none">
                    {i > 0 && <Icon name="next" size={16} className="mx-2 phone:hidden" />}
                    <span className="flex min-w-0 flex-1 flex-col self-stretch rounded-image border border-line bg-panel p-3 break-words phone:flex-row phone:justify-between phone:gap-4 phone:rounded-none phone:border-0 phone:border-t phone:bg-transparent phone:px-0 phone:py-2.5">
                      <b className="text-base leading-[22px] text-text">{step.name}</b>
                      <span className="text-sm leading-5 phone:text-right phone:text-base phone:leading-[22px]">
                        <RichText>{step.detail}</RichText>
                      </span>
                    </span>
                  </li>
                ))}
              </ol>
            )}
            {diagram && (
              <p>
                The full diagram is on the{" "}
                <Link href={`/system-design/#${diagram}`} className="underline">
                  whiteboard
                </Link>
                .
              </p>
            )}
          </Section>
        )}
        {project.tech.length > 0 && (
          <Section title="Built with">
            <ul className="flex flex-wrap gap-2">
              {project.tech.map((id) => (
                <li key={id}>
                  <Tag>{techName(content, id)}</Tag>
                </li>
              ))}
            </ul>
          </Section>
        )}
        {features && features.length > 0 && (
          <Section title="What it does">
            <ul className="flex list-disc flex-col gap-2 pl-5">
              {features.map((feature) => (
                <li key={feature}>
                  <RichText>{feature}</RichText>
                </li>
              ))}
            </ul>
          </Section>
        )}
        {filledDecisions.length > 0 && (
          <Section title="Challenges and decisions">
            {filledDecisions.map((d) => (
              <p key={d.title}>
                <b className="text-text">{d.title.replace(/\.?$/, ".")}</b> <RichText>{d.text}</RichText>
              </p>
            ))}
          </Section>
        )}
        {screens && screens.length > 0 && (
          <Section title="Screens">
            <Screens screens={screens} />
          </Section>
        )}
        {related.length > 0 && (
          <Section title="Related">
            <ul className="flex flex-col gap-6 phone:gap-3">
              {related.map((p) => (
                <li key={p.slug}>
                  <Link href={`/projects/${p.slug}/`} className="flex items-center gap-4 text-text hover:text-text">
                    {p.cover && <Picture name={p.cover} alt="" sizes="120px" className="h-19 w-30 flex-none rounded-control object-cover" />}
                    <span className="flex flex-col">
                      <b className="leading-6">{p.title}</b>
                      <span className="text-ui leading-[22px] text-quiet">
                        <RichText>{p.blurb ?? p.summary}</RichText>
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </Section>
        )}

        {projects.length > 1 && (
          <nav aria-label="More projects" className="flex flex-wrap justify-between gap-3 border-t border-line pt-6 phone:flex-col-reverse phone:border-t-0 phone:pt-3">
            <Button href={`/projects/${neighbour(-1).slug}/`} icon="back" large className="max-w-full whitespace-normal!">
              Previous: {neighbour(-1).shortTitle ?? neighbour(-1).title}
            </Button>
            <Button href={`/projects/${neighbour(1).slug}/`} iconAfter="next" large className="max-w-full whitespace-normal!">
              Next: {neighbour(1).shortTitle ?? neighbour(1).title}
            </Button>
          </nav>
        )}
      </main>
    </div>
  );
}
