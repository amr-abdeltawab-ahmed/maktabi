"use client";

import dynamic from "next/dynamic";
import { Dialog } from "@/components/ui/Dialog";
import { useStore } from "@/store";

const SearchBody = dynamic(() => import("./SearchBody").then((m) => m.SearchBody), { ssr: false });

export function SearchDialog() {
  const open = useStore((s) => s.overlay === "search");
  const close = () => {
    const { overlay, set } = useStore.getState();
    if (overlay === "search") set({ overlay: null });
  };
  return (
    <Dialog open={open} onClose={close} label="Search"
      className="mt-[min(90px,6dvh)]! max-w-[min(760px,calc(100vw-32px))]! border-line! bg-glass! shadow-panel! phone:m-0! phone:h-dvh phone:max-h-dvh! phone:max-w-full! phone:rounded-none! phone:border-0! phone:bg-ground! land:m-0! land:h-dvh land:max-h-dvh! land:max-w-full! land:rounded-none! land:border-0!">
      <SearchBody onClose={close} />
    </Dialog>
  );
}
