import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { RichText } from "@/components/ui/RichText";
import { SidePanel } from "@/components/ui/SidePanel";
import { EmptyState } from "@/components/ui/States";
import { getContent } from "@/lib/content";
import { isFilled } from "@/lib/text";

export function DeskView() {
  const { site, desk } = getContent();
  const items = desk.filter((item) => isFilled(item.text));
  return (
    <SidePanel label={site.pages.desk.title} width={600} className="flex flex-col gap-4 phone:-mt-10!">
      <h1 className="text-title phone:text-[26px] phone:leading-8">{site.pages.desk.title}</h1>
      <p className="text-quiet">
        <RichText>{site.pages.desk.intro}</RichText>
      </p>
      {items.length ? (
        <dl>
          {items.map((item) => (
            <div key={item.label} className="flex gap-5 border-t border-line py-3 phone:flex-col phone:gap-1">
              <dt className="w-[130px] flex-none font-bold wrap-break-word phone:w-auto">{item.label}</dt>
              <dd className="min-w-0 flex-1 text-ui leading-[23px] text-quiet">
                <RichText>{item.text}</RichText>
              </dd>
            </div>
          ))}
        </dl>
      ) : (
        <EmptyState title="The desk is clear" text="Nothing listed yet." />
      )}
      <Link href="/coffee/" className="flex min-h-11 items-center gap-1.5 text-ui font-semibold text-accent underline hover:text-accent">
        Coffee? <Icon name="next" size={15} />
      </Link>
    </SidePanel>
  );
}
