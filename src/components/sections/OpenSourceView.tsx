import { Icon } from "@/components/ui/Icon";
import { RichText } from "@/components/ui/RichText";
import { SidePanel } from "@/components/ui/SidePanel";
import { getContent } from "@/lib/content";
import { Workbench } from "./Workbench";

export function OpenSourceView() {
  const { site, openSource } = getContent();
  const page = site.pages["open-source"];
  return (
    <SidePanel label={page.title} width={600} className="flex flex-col gap-4 phone:-mt-10!">
      <h1 className="text-title phone:text-[26px] phone:leading-8">{page.title}</h1>
      <p className="text-quiet">
        <RichText>{page.intro}</RichText>
      </p>
      <Workbench data={openSource} />
      <div className="flex flex-wrap items-center justify-between gap-x-4 border-t border-line pt-3">
        <span className="text-sm text-quiet">
          <RichText>{openSource.countsNote}</RichText>
        </span>
        <a href={openSource.profileUrl} className="flex min-h-11 items-center gap-1.5 text-ui font-semibold underline">
          All repositories <Icon name="external" size={15} />
        </a>
      </div>
    </SidePanel>
  );
}
