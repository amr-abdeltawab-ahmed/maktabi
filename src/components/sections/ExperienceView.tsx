import { RichText } from "@/components/ui/RichText";
import { SidePanel } from "@/components/ui/SidePanel";
import { EmptyState } from "@/components/ui/States";
import { getContent } from "@/lib/content";
import { techName } from "@/lib/skills";
import { period } from "@/lib/text";
import { Timeline } from "./Timeline";

const hours: Record<string, string> = { "full-time": ", full time", "part-time": ", part time" };

export function ExperienceView() {
  const content = getContent();
  const page = content.site.pages.experience;
  const roles = content.experience.map((role) => {
    const project = content.projects.find((p) => p.slug === role.project);
    const names = (ids: string[]) => ids.map((id) => techName(content, id)).join(", ");
    return {
      ...role,
      title: role.role + (hours[role.type] ?? ""),
      period: period(role.from, role.to),
      stack: role.tech.length || !project ? names(role.tech) : `${project.shortTitle ?? project.title}: ${names(project.tech)}`,
    };
  });
  return (
    <SidePanel label={page.title} className="desk:contents! phone:pt-3!">
      <h1 className="text-title desk:sr-only phone:flex phone:min-h-9 phone:items-center phone:pl-9 phone:text-lg phone:font-bold phone:tracking-normal land:pl-11">{page.title}</h1>
      <p className="mt-2 mb-4 text-ui leading-[22px] text-quiet desk:hidden">
        <RichText>{page.intro}</RichText>
      </p>
      {!roles.length && <EmptyState title="No roles listed" text="Nothing listed yet." />}
      <ol className="desk:hidden">
        {[...roles].sort((a, b) => b.from.localeCompare(a.from)).map((role) => (
          <li key={role.id} className="relative flex flex-col gap-1 pb-5 pl-6 before:absolute before:top-[7px] before:left-0 before:size-3 before:rounded-full before:bg-lamp after:absolute after:top-6 after:bottom-0 after:left-[5px] after:w-0.5 after:bg-line">
            <h2 className="text-[19px] leading-[25px] font-bold">{role.company}</h2>
            <p className="text-ui leading-[21px]">{role.title}</p>
            <p className="font-mono text-sm text-quiet">{role.period}</p>
            <p className="text-ui leading-[22px] text-quiet">
              <RichText>{role.summary}</RichText>
            </p>
          </li>
        ))}
      </ol>
      {roles.length > 0 && <Timeline title={page.title} roles={roles} now={new Date().toISOString().slice(0, 7)} />}
    </SidePanel>
  );
}
