"use client";

import { Button } from "@/components/ui/Button";
import { useStore } from "@/store";

export function LabelsToggle() {
  const { labels, set } = useStore();
  return (
    <Button glass icon="eye" onClick={() => set({ labels: !labels })} className="js-only">
      {labels ? "Hide labels" : "Show labels"}
    </Button>
  );
}
