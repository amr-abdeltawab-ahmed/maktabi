const paths = {
  home: "M4 11l8-7 8 7v9h-5v-6H9v6H4z",
  code: "M8 7l-5 5 5 5M16 7l5 5-5 5",
  board: "M3 4h18v12H3zM8 20l4-4 4 4M7 8h5M7 11h8",
  books: "M5 4h5v16H5zM10 4h4v16h-4zM15 5l4-1 3 15-4 1z",
  branch: "M6 8v8M6 8a2 2 0 100-4 2 2 0 000 4zM6 20a2 2 0 100-4 2 2 0 000 4zM18 10a2 2 0 100-4 2 2 0 000 4zM18 10c0 4-6 3-12 5",
  user: "M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c1-5 4-6 8-6s7 1 8 6",
  briefcase: "M3 8h18v12H3zM9 8V5h6v3M3 13h18",
  award: "M12 14a5 5 0 100-10 5 5 0 000 10zM9 13l-2 8 5-3 5 3-2-8",
  desk: "M3 9h18M5 9v11M19 9v11M13 9v6h6",
  mail: "M3 6h18v13H3zM3 7l9 7 9-7",
  search: "M11 18a7 7 0 100-14 7 7 0 000 14zM16 16l5 5",
  bolt: "M13 2L5 14h6l-1 8 8-12h-6z",
  eye: "M2 12c3-5 6-7 10-7s7 2 10 7c-3 5-6 7-10 7s-7-2-10-7zM12 15a3 3 0 100-6 3 3 0 000 6z",
  terminal: "M4 5h16v14H4zM7 9l3 3-3 3M12 15h5",
  sun: "M12 16a4 4 0 100-8 4 4 0 000 8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19",
  moon: "M20 14A8 8 0 0110 4a8 8 0 1010 10z",
  mute: "M4 10v4h4l5 4V6L8 10zM17 10l4 4M21 10l-4 4",
  sound: "M4 10v4h4l5 4V6L8 10zM17 9a4 4 0 010 6M19.500 7a7 7 0 010 10",
  reset: "M4 12a8 8 0 108-8 8 8 0 00-6 3M4 3v5h5",
  settings: "M4 7h10M18 7h2M4 17h2M10 17h10M16 9.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5zM8 19.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5z",
  back: "M20 12H4M10 6l-6 6 6 6",
  next: "M4 12h16M14 6l6 6-6 6",
  external: "M14 4h6v6M20 4l-9 9M18 14v6H4V6h6",
  copy: "M8 8h12v12H8zM4 16V4h12",
  check: "M4 12l5 5L20 6",
  alert: "M12 3l10 18H2zM12 10v5M12 18v.5",
  close: "M5 5l14 14M19 5L5 19",
  plus: "M12 4v16M4 12h16",
  minus: "M4 12h16",
  download: "M12 3v12M7 11l5 5 5-5M4 20h16",
  star: "M12 3l3 6 6 1-4.5 4.5 1 6.5-5.5-3-5.5 3 1-6.5L3 10l6-1z",
};

export type IconName = keyof typeof paths;

export function Icon({ name, size = 18, className }: { name: IconName; size?: number; className?: string }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={`flex-none ${className ?? ""}`}>
      <path d={paths[name]} />
    </svg>
  );
}
