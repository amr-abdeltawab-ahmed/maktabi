import { Workstation } from "@/components/projects/Workstation";
import { getContent } from "@/lib/content";
import { techName } from "@/lib/skills";

export function ProjectsView() {
  const content = getContent();
  const { site, projects, openSource } = content;
  return (
    <Workstation
      title={site.pages.projects.title}
      items={projects.map(({ slug, title, shortTitle, kind, categories, summary, cover, tech }) => (
        { slug, title, shortTitle, kind, categories, summary, cover, tech: tech.map((id) => techName(content, id)) }
      ))}
      repositories={[...openSource.repositories, ...openSource.libraries, ...openSource.contributions]}
      profileUrl={openSource.profileUrl}
    />
  );
}
