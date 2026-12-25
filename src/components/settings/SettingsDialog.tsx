"use client";

import { usePathname, useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { cx } from "@/components/ui/cx";
import { Dialog } from "@/components/ui/Dialog";
import { IconButton } from "@/components/ui/IconButton";
import { Kbd } from "@/components/ui/Tag";
import { useStore } from "@/store";

const lights = [["day", "Day"], ["night", "Night"], ["local", "My local time"]] as const;
const qualities = [["auto", "Auto"], ["high", "High"], ["low", "Low"]] as const;
const keyboard = [["Ctrl K", "search"], ["T", "terminal"], ["R", "recruiter"], ["L", "labels"]];
const row = "flex items-center justify-between gap-6 border-t border-line py-3";

function Segmented<T extends string>({ label, options, value, onPick }: { label: string; options: readonly (readonly [T, string])[]; value: string; onPick: (value: T) => void }) {
  return (
    <div className={row}>
      <span className="font-semibold">{label}</span>
      <div role="group" aria-label={label} className="flex overflow-hidden rounded-control border border-line">
        {options.map(([id, text]) => (
          <button key={id} type="button" aria-pressed={value === id} onClick={() => onPick(id)}
            className={cx("min-h-11 px-4 text-ui font-semibold focus-visible:-outline-offset-2", value === id ? "bg-lamp text-on-lamp" : "text-quiet hover:bg-raised")}>
            {text}
          </button>
        ))}
      </div>
    </div>
  );
}

function Switch({ label, text, on, disabled, onToggle }: { label: string; text: string; on: boolean; disabled?: boolean; onToggle: () => void }) {
  return (
    <div className={row}>
      <span className="flex flex-col">
        <span className="leading-[22px] font-semibold">{label}</span>
        <span className="text-sm text-quiet">{text}</span>
      </span>
      <button type="button" role="switch" aria-label={label} aria-checked={on} disabled={disabled} onClick={onToggle} className="flex h-11 w-13 flex-none items-center disabled:opacity-40">
        <span className={cx("block h-7.5 w-13 rounded-full border border-line-strong p-[3px]", on ? "bg-signal" : "bg-raised")}>
          <span className={cx("block size-5.5 rounded-full transition-[margin]", on ? "ml-5.5 bg-ground" : "bg-quiet")} />
        </span>
      </button>
    </div>
  );
}

function SettingsBody({ onClose }: { onClose: () => void }) {
  const { time, graphics, sound, motion, tilt, labels, shortcuts, cameraResets, roomLive, set } = useStore();
  const router = useRouter();
  const home = usePathname() === "/";
  const still = graphics === "still";
  // From a section a reset still leads back to the office.
  const noCamera = home && !roomLive;
  const reduced = motion === "reduced" || (motion === "system" && matchMedia("(prefers-reduced-motion: reduce)").matches);
  const onOff = (on: boolean) => (on ? "On" : "Off");
  const next = <T,>(all: readonly T[], value: T) => all[(all.indexOf(value) + 1) % all.length];
  const skip3d = () => set({ graphics: still ? "auto" : "still" });
  const introduce = () => {
    set({ introSeen: false, overlay: null });
    if (!home) router.push("/");
  };
  // Phones: one line each, tap to change.
  const lines: [string, string, () => void][] = [
    ["Office light", { day: "Day", night: "Night", local: "Local time" }[time], () => set({ time: next(["day", "night", "local"], time) })],
    ["Sound", onOff(sound), () => set({ sound: !sound })],
    ["Reduce motion", { system: "Follows phone", reduced: "On", full: "Off" }[motion], () => set({ motion: next(["system", "reduced", "full"], motion) })],
    ["Graphics", { auto: "Auto", high: "High", low: "Low", still: "Pictures" }[graphics], () => set({ graphics: next(["auto", "high", "low"], graphics) })],
    ["Skip 3D, use pictures", onOff(still), skip3d],
    ["Always show labels", onOff(labels), () => set({ labels: !labels })],
  ];

  return (
    <>
      <div className="flex items-center justify-between py-2.5 pr-2 pl-7 phone:py-1 phone:pr-3 phone:pl-5">
        <h2 className="text-2xl font-extrabold phone:text-[22px]">Settings</h2>
        <IconButton icon="close" label="Close settings" onClick={onClose} />
      </div>

      <div className="px-7 phone:hidden">
        <Segmented label="Office light" options={lights} value={time} onPick={(value) => set({ time: value })} />
        <Segmented label="Graphics" options={qualities} value={graphics} onPick={(value) => set({ graphics: value })} />
        <Switch label="Skip 3D, use pictures" text="Still pictures of the office instead of the live room" on={still} onToggle={skip3d} />
        <Switch label="Sound" text="Room tone, keys and coffee. Off until you ask" on={sound} onToggle={() => set({ sound: !sound })} />
        <Switch label="Reduce motion" text="Cuts between views instead of moving the camera" on={reduced} onToggle={() => set({ motion: reduced ? "full" : "reduced" })} />
        <Switch label="Camera follows pointer" text="A slight tilt as you move, two degrees at most" on={tilt} disabled={noCamera} onToggle={() => set({ tilt: !tilt })} />
        <Switch label="Always show labels" text="Names on every lamp" on={labels} onToggle={() => set({ labels: !labels })} />
        <Switch label="Single-key shortcuts" text="T, R and L act on their own" on={shortcuts} onToggle={() => set({ shortcuts: !shortcuts })} />
        <div className={row}>
          <span className="font-semibold">Keyboard</span>
          <span className="flex flex-wrap items-center justify-end gap-x-3 gap-y-1 text-sm text-quiet">
            {keyboard.map(([key, what]) => (
              <span key={key} className={cx("flex items-center gap-3", !shortcuts && key.length === 1 && "line-through")}>
                <Kbd>{key}</Kbd>
                {what}
              </span>
            ))}
          </span>
        </div>
      </div>
      <div className="flex flex-wrap gap-3 border-t border-line px-7 py-4 phone:hidden">
        {!noCamera && <Button icon="reset" onClick={() => set({ cameraResets: cameraResets + 1, hover: null, overlay: null })}>Reset camera</Button>}
        <Button variant="quiet" onClick={introduce}>Show the introduction again</Button>
      </div>

      <div className="hidden flex-col px-5 pb-3 phone:flex">
        {lines.map(([label, value, change]) => (
          <button key={label} type="button" onClick={change} className="flex min-h-14 items-center justify-between gap-4 border-t border-line text-left font-semibold">
            <span className="text-[17px]">{label}</span>
            <span className="text-accent">{value}</span>
          </button>
        ))}
        <Button variant="quiet" onClick={introduce}>Show the introduction again</Button>
        <Button variant="main" large onClick={onClose} className="mt-2">Done</Button>
      </div>
    </>
  );
}

export function SettingsDialog() {
  const open = useStore((s) => s.overlay === "settings");
  const close = () => {
    const { overlay, set } = useStore.getState();
    if (overlay === "settings") set({ overlay: null });
  };
  return (
    <Dialog open={open} onClose={close} label="Settings"
      className="border-line! bg-glass! shadow-panel! phone:mb-0! phone:max-h-[92dvh]! phone:max-w-full! phone:rounded-b-none! phone:bg-panel!">
      <span aria-hidden="true" className="mx-auto mt-3 hidden h-1 w-10 rounded-full bg-thumb phone:block" />
      <SettingsBody onClose={close} />
    </Dialog>
  );
}
