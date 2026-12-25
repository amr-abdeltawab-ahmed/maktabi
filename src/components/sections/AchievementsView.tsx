import { SidePanel } from "@/components/ui/SidePanel";
import { getContent } from "@/lib/content";
import { Wall } from "./Wall";

export function AchievementsView() {
  const { site, achievements } = getContent();
  const page = site.pages.achievements;
  return (
    <SidePanel label={page.title} className="desk:contents! phone:-mt-10!">
      <h1 className="text-title desk:absolute desk:top-[84px] desk:left-[calc(var(--rail)+24px)] desk:z-(--layer-panel) desk:text-2xl desk:leading-[30px] desk:tracking-normal desk:day:rounded-control desk:day:bg-glass desk:day:px-3 phone:text-[26px] phone:leading-8">
        {page.title}
      </h1>
      <p className="mt-2 mb-4 text-ui leading-[22px] text-quiet desk:hidden">{page.intro}</p>
      <Wall items={achievements} />
    </SidePanel>
  );
}
