"use client";

import { SearchDialog } from "@/components/search/SearchDialog";
import { SettingsDialog } from "@/components/settings/SettingsDialog";
import { Terminal } from "@/components/terminal/Terminal";
import { Toaster } from "@/components/ui/Toaster";
import { Shortcuts } from "./Shortcuts";

export function Overlays() {
  return (
    <>
      <SearchDialog />
      <Terminal />
      <SettingsDialog />
      <Shortcuts />
      <Toaster />
    </>
  );
}
