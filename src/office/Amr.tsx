"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { MathUtils, type Object3D } from "three";
import type { Zone } from "@/lib/schema";
import { useStore } from "@/store";
import type { RoomAssets } from "./assets";
import { approach } from "./motion";
import { inZone } from "./Zones";

const idleAfter = 30_000;
const framesPerSecond = 8;
const headTurn = 0.4;
const chairSway = MathUtils.degToRad(1.5);

/**
 * Head turn toward the hovered zone, and breathing with a little chair sway when nothing happens.
 * A rigged public/models/amr.glb (typing, coffee, walking, waving) would be loaded here: hide the three
 * Amr nodes of office.glb and drive its clips with an AnimationMixer from the same idle and hover state.
 */
export function Amr({ room, hovered, active }: { room: RoomAssets; hovered?: Zone; active: boolean }) {
  const invalidate = useThree((s) => s.invalidate);
  const covered = useStore((s) => s.overlay !== null);
  const idle = useRef(false);
  const parts = useRef<{ body: Object3D; head: Object3D; chair: Object3D; height: number; neck: number } | null>(null);
  useEffect(() => {
    const find = (name: string) => room.nodes.find((n) => n.name === name)!.object;
    const [body, head, chair] = [find("Amr_Body"), find("Amr_Head"), find("Amr_Chair")];
    parts.current = { body, head, chair, height: body.scale.y, neck: head.position.y };
  }, [room]);

  // He looks toward -z, at his monitors.
  const yaw = useMemo(() => {
    const found = Object.entries(room.manifest.nodes).find(([name]) => inZone(name, hovered));
    if (!found) return 0;
    const { min, max } = found[1].box;
    const head = room.manifest.nodes.Amr_Head.box;
    const angle = Math.atan2((head.min[0] + head.max[0] - min[0] - max[0]) / 2, (head.min[2] + head.max[2] - min[2] - max[2]) / 2);
    return MathUtils.clamp(angle, -headTurn, headTurn);
  }, [hovered, room]);

  useEffect(() => invalidate(), [yaw, invalidate]);

  useEffect(() => {
    if (!active || covered) return;
    let last = performance.now();
    const rest = () => {
      last = performance.now();
      if (!idle.current) return;
      idle.current = false;
      invalidate();
    };
    const timer = setInterval(() => {
      if (document.hidden || performance.now() - last < idleAfter) return;
      idle.current = true;
      invalidate();
    }, 1000 / framesPerSecond);
    const events = ["pointermove", "pointerdown", "keydown", "wheel"] as const;
    events.forEach((e) => addEventListener(e, rest, { passive: true }));
    return () => {
      clearInterval(timer);
      events.forEach((e) => removeEventListener(e, rest));
      rest();
    };
  }, [active, covered, invalidate]);

  useFrame((_, delta) => {
    if (!parts.current) return;
    const { body, head, chair, height, neck } = parts.current;
    const wave = idle.current ? Math.sin((performance.now() / 5000) * Math.PI * 2) : 0;
    body.scale.y = height * (1 + 0.004 * wave);
    head.position.y = neck + 0.006 * wave;
    chair.rotation.y = chairSway * wave;
    if (head.rotation.y === yaw) return;
    head.rotation.y = approach(head.rotation.y, yaw, delta, 0.18);
    invalidate();
  });

  return null;
}
