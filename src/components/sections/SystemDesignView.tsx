import { Whiteboard } from "@/components/projects/Whiteboard";
import { getContent } from "@/lib/content";

export function SystemDesignView() {
  const { site, systemDesigns, projects } = getContent();
  return (
    <Whiteboard
      title={site.pages["system-design"].title}
      designs={systemDesigns}
      names={Object.fromEntries(projects.map((p) => [p.slug, p.shortTitle ?? p.title]))}
    />
  );
}
