import { Button } from "@/components/ui/Button";
import { CvButton } from "@/components/ui/CvButton";
import { Icon, type IconName } from "@/components/ui/Icon";
import { RichText } from "@/components/ui/RichText";
import { SidePanel } from "@/components/ui/SidePanel";
import { getContent } from "@/lib/content";
import { isFilled } from "@/lib/text";
import { ContactForm } from "./ContactForm";

const icons: Record<string, IconName> = { github: "branch", linkedin: "user", website: "external" };
// A row of icons and words on desktop, plain underlined words on a phone.
const row = "flex min-h-12 min-w-0 items-center gap-2 text-ui text-text wrap-anywhere hover:text-text hover:underline [&>svg]:text-accent phone:min-h-11 phone:font-semibold phone:text-signal phone:underline phone:hover:text-signal phone:[&>svg]:hidden";

export function ContactView() {
  const { site, profile } = getContent();
  const page = site.pages.contact;
  return (
    <SidePanel label={page.title} width={600} className="flex flex-col gap-4 phone:-mt-11! phone:gap-3.5">
      <h1 className="text-title phone:text-[26px] phone:leading-8">{page.title}</h1>
      <p className="text-quiet phone:hidden">
        <RichText>{page.intro}</RichText>
        {profile.availability && isFilled(profile.availability) && (
          <>
            {" "}
            Availability: <RichText>{profile.availability}</RichText>
          </>
        )}
      </p>
      <ContactForm to={profile.email} />
      <Button href={`mailto:${profile.email}`} variant="main" large icon="mail" className="hidden! [html:not(.js)_&]:inline-flex!">
        Email me
      </Button>
      <div className="mt-auto grid grid-cols-2 gap-x-3 border-t border-line phone:flex phone:flex-wrap phone:justify-between phone:border-0">
        <a href={`mailto:${profile.email}`} className={`${row} phone:hidden`}>
          <Icon name="mail" />
          {profile.email}
        </a>
        {profile.links.map((link) => (
          <a key={link.id} href={link.url} className={row}>
            <Icon name={icons[link.id]} />
            {link.label}
          </a>
        ))}
        <CvButton cv={profile.cv} variant="quiet" className={`${row} justify-start! border-0! px-0! font-normal! hover:bg-transparent!`}>
          Download CV, PDF
        </CvButton>
      </div>
    </SidePanel>
  );
}
