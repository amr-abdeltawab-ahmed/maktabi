"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import type { Office } from "@/lib/schema";
import { isDay, useStore } from "@/store";
import { Amr } from "./Amr";
import { loadRoom, type RoomAssets, type Time } from "./assets";
import { CameraRig } from "./CameraRig";
import { useMedia, useReducedMotion } from "./motion";
import { Zones } from "./Zones";
import { phoneQuery } from "./zones";

export type RoomProps = {
  office: Office;
  view: string;
  onReady: () => void;
  onProgress: (done: number) => void;
  onFail: (error: unknown) => void;
};

function Light({ room, time }: { room: RoomAssets; time: Time }) {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    // A light map that fails to load leaves the current light on.
    void room.show(time).then(() => invalidate(), () => {});
  }, [room, time, invalidate]);
  useFrame(() => {
    if (room.step()) invalidate();
  });
  return null;
}

/** The live room: a transparent canvas over the still picture, hidden while a section's still is shown. */
export default function Room({ office, view, onReady, onProgress, onFail }: RoomProps) {
  const [room, setRoom] = useState<RoomAssets>();
  const time: Time = useStore((s) => isDay(s.time)) ? "day" : "night";
  const graphics = useStore((s) => s.graphics);
  const hover = useStore((s) => s.hover);
  const reduced = useReducedMotion();
  const phone = useMedia(phoneQuery);
  const [covered, setCovered] = useState(true);
  const [revealed, setRevealed] = useState(false);
  const [slow, setSlow] = useState(false);
  const callbacks = useRef({ onReady, onProgress, onFail });
  const firstTime = useRef(time);

  useEffect(() => {
    let live = true;
    let loaded: RoomAssets | undefined;
    const { onProgress, onFail } = callbacks.current;
    // Later light maps and an abandoned load must not bring the progress card back.
    loadRoom(firstTime.current, (done) => live && !loaded && onProgress(done)).then(
      (value) => {
        if (!live) return value.dispose();
        loaded = value;
        setRoom(value);
      },
      (error: unknown) => live && onFail(error),
    );
    return () => {
      live = false;
      loaded?.dispose();
    };
  }, []);

  if (!room) return null;
  const zone = office.zones.find((z) => z.id === view);
  const isOffice = !zone?.camera;
  const camera = zone?.camera ?? (phone ? office.phone.camera : office.office.camera);
  const shift = camera.shift ?? (isOffice && !phone ? room.manifest.officeViewShiftX : 0);
  // Phones cut to the still.
  const still = reduced || phone;
  const hovered = isOffice ? office.zones.find((z) => z.id === hover) : undefined;
  const dpr = graphics === "low" || (graphics === "auto" && slow) ? 1 : Math.min(devicePixelRatio, 1.5);
  // Covering fades, uncovering is immediate so the flight starts from what is on screen.
  const fade = still ? 150 : !revealed ? 600 : covered ? 240 : 0;

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-ground"
      style={{ opacity: covered ? 0 : 1, transition: `opacity ${fade}ms, background-color 1.2s` }}
      onTransitionEnd={(e) => e.propertyName === "opacity" && !covered && setRevealed(true)}>
      <Canvas frameloop="demand" flat dpr={dpr} camera={{ near: 0.5, far: 200 }} gl={{ alpha: true, antialias: true }}
        onCreated={({ gl }) => {
          // Unmounting loses the context on purpose, after the canvas has left the page.
          gl.domElement.addEventListener("webglcontextlost", (e) => gl.domElement.isConnected && callbacks.current.onFail(e));
          callbacks.current.onReady();
        }}>
        <primitive object={room.scene} />
        <CameraRig camera={camera} shift={shift} office={isOffice} still={still} onCovered={setCovered} onSlow={() => setSlow(true)} />
        <Zones nodes={room.nodes} hovered={hovered} />
        <Amr room={room} hovered={hovered} active={isOffice && !reduced} />
        <Light room={room} time={time} />
      </Canvas>
    </div>
  );
}
