"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useRef } from "react";
import { MathUtils, PerspectiveCamera, Spherical, Vector3 } from "three";
import type { Office } from "@/lib/schema";
import { useStore } from "@/store";
import { approach, ease } from "./motion";

type Pose = { position: Vector3; target: Vector3; fov: number; shift: number };

type Props = {
  camera: NonNullable<Office["zones"][number]["camera"]>;
  /** Lens shift as a fraction of the box width. */
  shift: number;
  office: boolean;
  still: boolean;
  onCovered: (covered: boolean) => void;
  onSlow: () => void;
};

const pose = (camera: Props["camera"], shift: number): Pose => ({
  position: new Vector3(...camera.position), target: new Vector3(...camera.target), fov: camera.fov, shift,
});
const clone = (p: Pose): Pose => ({ ...p, position: p.position.clone(), target: p.target.clone() });
const backSeconds = 0.9;
const tiltAngle = MathUtils.degToRad(2);
const spherical = new Spherical();

/** Flies between the fixed cameras and leans a little toward the pointer in the office view. */
export function CameraRig({ camera: goal, shift, office, still, onCovered, onSlow }: Props) {
  const get = useThree((s) => s.get);
  const size = useThree((s) => s.size);
  const invalidate = useThree((s) => s.invalidate);
  const tiltOn = useStore((s) => s.tilt) && office && !still;
  const resets = useStore((s) => s.cameraResets);
  const current = useRef<Pose | null>(null);
  const flight = useRef<{ from: Pose; to: Pose; start: number; seconds: number; frames: number } | null>(null);
  const wasOffice = useRef(office);
  const tilt = useRef({ x: 0, y: 0, goalX: 0, goalY: 0 });

  const apply = () => {
    const camera = get().camera as PerspectiveCamera;
    const { width, height } = get().size;
    const { position, target, fov, shift } = current.current!;
    spherical.setFromVector3(camera.position.copy(position).sub(target));
    spherical.theta += tilt.current.x * tiltAngle;
    spherical.phi += (tilt.current.y * tiltAngle) / 2;
    camera.position.setFromSpherical(spherical).add(target);
    camera.lookAt(target);
    camera.fov = fov;
    camera.aspect = width / height;
    camera.setViewOffset(width, height, shift * width, 0, width, height);
  };

  const draw = () => {
    apply();
    const { gl, scene, camera } = get();
    gl.render(scene, camera);
  };

  useLayoutEffect(() => {
    const to = pose(goal, shift);
    const from = current.current;
    const cameFromOffice = wasOffice.current;
    wasOffice.current = office;
    if (!from || still) {
      flight.current = null;
      current.current = to;
      // Reduced motion leaves the last frame in place and only cross-fades to the still.
      if (!from || office) draw();
      onCovered(!office);
      return;
    }
    if (!flight.current && from.position.equals(to.position) && from.target.equals(to.target) && from.shift === to.shift) return;
    const seconds = office || !cameFromOffice ? backSeconds : (goal.travel ?? backSeconds);
    flight.current = { from: clone(from), to, start: performance.now(), seconds, frames: 0 };
    onCovered(false);
    invalidate();
  }, [goal, shift, office, still]); // eslint-disable-line react-hooks/exhaustive-deps

  // A resize clears the canvas, so it is drawn again at once, also while covered.
  useLayoutEffect(() => draw(), [size]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const t = tilt.current;
    const lean = (x: number, y: number) => {
      t.goalX = x;
      t.goalY = y;
      invalidate();
    };
    if (!tiltOn) {
      lean(0, 0);
      return;
    }
    const onMove = (e: PointerEvent) => e.pointerType === "mouse" && lean(1 - (2 * e.clientX) / innerWidth, 1 - (2 * e.clientY) / innerHeight);
    addEventListener("pointermove", onMove);
    return () => removeEventListener("pointermove", onMove);
  }, [tiltOn, invalidate]);

  useEffect(() => {
    Object.assign(tilt.current, { goalX: 0, goalY: 0 });
    invalidate();
  }, [resets, invalidate]);

  useFrame((_, delta) => {
    const t = tilt.current;
    const leaning = t.x !== t.goalX || t.y !== t.goalY;
    t.x = approach(t.x, t.goalX, delta, 0.15);
    t.y = approach(t.y, t.goalY, delta, 0.15);
    const f = flight.current;
    if (f) {
      const elapsed = (performance.now() - f.start) / 1000;
      const k = ease(Math.min(1, elapsed / f.seconds));
      const now = current.current!;
      now.position.lerpVectors(f.from.position, f.to.position, k);
      now.target.lerpVectors(f.from.target, f.to.target, k);
      now.fov = MathUtils.lerp(f.from.fov, f.to.fov, k);
      now.shift = MathUtils.lerp(f.from.shift, f.to.shift, k);
      f.frames++;
      if (elapsed >= f.seconds) {
        flight.current = null;
        // A much longer flight means the tab was hidden, not that the device is slow.
        if (elapsed < 2 * f.seconds && f.frames / elapsed < 45) onSlow();
        if (!office) onCovered(true);
      }
    }
    if (!f && !leaning) return;
    apply();
    if (flight.current || t.x !== t.goalX || t.y !== t.goalY) invalidate();
  });

  return null;
}
