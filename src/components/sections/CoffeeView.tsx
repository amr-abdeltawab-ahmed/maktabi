import { RichText } from "@/components/ui/RichText";
import { SidePanel } from "@/components/ui/SidePanel";
import { EmptyState } from "@/components/ui/States";
import { getContent } from "@/lib/content";
import { Cups } from "./Cups";

export function CoffeeView() {
  const { site, coffee } = getContent();
  return (
    <SidePanel label={site.pages.coffee.title} width={480} phone="sheet" className="flex flex-col gap-5 phone:gap-3 land:gap-3">
      <h1 className="text-title">{site.pages.coffee.title}</h1>
      <p className="text-quiet">
        <RichText>{site.pages.coffee.intro}</RichText>
      </p>
      {coffee.length ? <Cups cups={coffee} /> : <EmptyState title="The machine is empty" text="Nothing listed yet." />}
    </SidePanel>
  );
}
