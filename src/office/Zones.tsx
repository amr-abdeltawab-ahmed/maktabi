"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import { SRGBColorSpace } from "three";
import type { Zone } from "@/lib/schema";
import { useStore } from "@/store";
import type { RoomAssets } from "./assets";
import { approach } from "./motion";

/** Whether a model node belongs to a zone: "Stand" covers Stand_1 to Stand_3. */
export const inZone = (node: string, zone?: Zone) => !!zone?.mesh && (node === zone.mesh || node.startsWith(`${zone.mesh}_`));

// Hover light: a 35% shade over the room, a 3% lift on the object. Both in screen (sRGB) terms.
const dimmed = 0.65;
const lifted = 1.03;

/** Lights the hovered zone and dims the rest. */
export function Zones({ nodes, hovered }: { nodes: RoomAssets["nodes"]; hovered?: Zone }) {
  const invalidate = useThree((s) => s.invalidate);
  const levels = useRef(new Map<string, number>());
  useEffect(() => invalidate(), [hovered, invalidate]);

  useFrame((_, delta) => {
    for (const { name, material } of nodes) {
      if (!material) continue;
      const goal = !hovered ? 1 : inZone(name, hovered) ? lifted : dimmed;
      const level = levels.current.get(name) ?? 1;
      if (level === goal) continue;
      const next = approach(level, goal, delta, 0.05);
      levels.current.set(name, next);
      material.color.setRGB(next, next, next, SRGBColorSpace);
      invalidate();
    }
  });

  // The pointer leaves no event behind when a click removes the lamp.
  useEffect(() => () => useStore.getState().set({ hover: null }), []);
  return null;
}
