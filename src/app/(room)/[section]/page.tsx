import { AboutView } from "@/components/sections/AboutView";
import { AchievementsView } from "@/components/sections/AchievementsView";
import { CoffeeView } from "@/components/sections/CoffeeView";
import { ContactView } from "@/components/sections/ContactView";
import { DeskView } from "@/components/sections/DeskView";
import { ExperienceView } from "@/components/sections/ExperienceView";
import { OpenSourceView } from "@/components/sections/OpenSourceView";
import { ProjectsView } from "@/components/sections/ProjectsView";
import { SkillsView } from "@/components/sections/SkillsView";
import { SystemDesignView } from "@/components/sections/SystemDesignView";
import { getContent } from "@/lib/content";

const views: Record<string, () => React.ReactNode> = {
  projects: ProjectsView,
  "system-design": SystemDesignView,
  skills: SkillsView,
  "open-source": OpenSourceView,
  about: AboutView,
  experience: ExperienceView,
  achievements: AchievementsView,
  desk: DeskView,
  coffee: CoffeeView,
  contact: ContactView,
};

type Props = { params: Promise<{ section: string }> };

const zones = () => getContent().office.zones.filter((z) => z.surface !== "page");

export const dynamicParams = false;

export const generateStaticParams = () => zones().map((z) => ({ section: z.route.slice(1) }));

export async function generateMetadata({ params }: Props) {
  const { section } = await params;
  const zone = zones().find((z) => z.route === `/${section}`)!;
  return { title: zone.label, description: zone.hint };
}

export default async function Page({ params }: Props) {
  const View = views[(await params).section];
  return <View />;
}
