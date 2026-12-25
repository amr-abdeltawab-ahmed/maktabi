import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { RichText } from "@/components/ui/RichText";
import { getContent } from "@/lib/content";
import { skillGroups } from "@/lib/skills";
import { SkillsShelves } from "./SkillsShelves";

export function SkillsView() {
  const content = getContent();
  const page = content.site.pages.skills;
  const label = content.office.zones.find((z) => z.id === "skills")?.label ?? page.title;
  const groups = skillGroups(content);
  return (
    <SkillsShelves groups={groups} label={page.title}
      header={
        <>
          <h1 className="text-title phone:absolute phone:-top-[114px] phone:left-14 phone:text-lg phone:leading-6 phone:font-bold phone:tracking-normal">
            <span className="phone:hidden">{page.title}</span>
            <span className="hidden phone:inline">{label}</span>
          </h1>
          <p className="text-ui leading-[22px] text-quiet phone:hidden">
            <RichText>{page.intro}</RichText>
          </p>
        </>
      }
      footer={
        <Link href="/projects/" className="mt-auto flex min-h-11 flex-none items-center gap-1.5 text-ui font-semibold underline phone:px-5">
          See these in projects <Icon name="next" size={16} />
        </Link>
      }
    />
  );
}
