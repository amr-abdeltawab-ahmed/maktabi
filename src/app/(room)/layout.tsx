import type { ReactNode } from "react";
import { BottomBar } from "@/components/shell/BottomBar";
import { Rail } from "@/components/shell/Rail";
import { SectionChrome } from "@/components/shell/SectionChrome";
import { getContent } from "@/lib/content";
import { StageBox } from "@/office/StageBox";

export default function RoomLayout({ children }: { children: ReactNode }) {
  const { office, profile } = getContent();
  return (
    <div className="relative min-h-dvh desk:h-dvh desk:overflow-hidden land:h-dvh land:overflow-hidden">
      <Rail name={profile.name} />
      <StageBox office={office} />
      <SectionChrome zones={office.zones} />
      <main>{children}</main>
      <BottomBar zones={office.zones} />
    </div>
  );
}
