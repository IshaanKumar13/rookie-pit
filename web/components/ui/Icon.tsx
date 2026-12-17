const paths: Record<string, string> = {
  pointer: "M4 3l16.5 8.1-7 2.1-3.6 7.6zM14 14l6 6",
  zoom: "M12 5v14M5 12h14",
  minus: "M5 12h14",
  arrow: "M4 12h16m-6-6 6 6-6 6",
  steer:
    "M12 2v20M2 12h20M8.5 5.5 12 2l3.5 3.5M8.5 18.5 12 22l3.5-3.5M5.5 8.5 2 12l3.5 3.5m13-7 3.5 3.5-3.5 3.5",
  bolt: "M14 2 4 14h7l-1 8 10-13h-7z",
  drive: "M5 6h14v12H5zm0 6h14M3 3h4v6H3zm14 0h4v6h-4zM3 15h4v6H3zm14 0h4v6h-4zM12 6v12",
  shield: "M12 2 3.8 5v6c0 5.5 4.6 9.3 8.2 11 3.6-1.7 8.2-5.5 8.2-11V5zM8 11l3 3 5-5",
  chip: "M5 5h14v14H5zm4 4h6v6H9zM8 2v3m4-3v3m4-3v3M8 19v3m4-3v3m4-3v3M2 8h3m-3 4h3m-3 4h3m14-8h3m-3 4h3m-3 4h3",
  intake: "M5 20a3 3 0 0 1 0-6h14a3 3 0 1 1 0 6zm0-3h.1m7 0h.1m6.9 0h.1M12 2v9m-4-4 4 4 4-4",
  lift: "M4 21V3m16 18V3M2 21h20M9 7l3-4 3 4m-3-3v12m-3-3 3 3 3-3",
  code: "m7 6-6 6 6 6m10-12 6 6-6 6M14 3l-4 18",

  cube: "M12 2 2.8 7.1v10L12 22l9.2-4.9v-10L12 2Zm0 10v10M3 7l9 5 9-5M7.5 4.6l9.2 5",
  book: "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14",
  full: "M3 9V4q0-1 1-1h5m6 0h5q1 0 1 1v5m0 6v5q0 1-1 1h-5m-6 0H4q-1 0-1-1v-5",
  exit: "M9 3v6H3m12-6v6h6M9 21v-6H3m12 6v-6h6",
  reset: "M4 10a8.5 8.5 0 1 1 .8 6M4 4v6h6",
  mouse: "M5 9a7 7 0 1 1 14 0v6a7 7 0 1 1-14 0zM12 6v4",
  camera: "M3 7h4l2-3h6l2 3h4q1 0 1 1v11H2V8q0-1 1-1ZM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z",
  layers: "M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5",
  flag: "M5 22V4m0 0c5-5 9 4 15-1v11c-6 5-10-4-15 1",
  next: "m9 5 7 7-7 7",
  down: "m5 9 7 7 7-7",
  back: "m15 5-7 7 7 7",
  check: "m4 12 5 5L20 6",
};
export function Icon({ name, size = 20 }: { name: string; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.75"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  );
}
export function Logo() {
  return (
    <svg aria-hidden="true" width="37" height="38" viewBox="0 0 38 38">
      <defs>
        <linearGradient id="top" x2=".9" y2=".8">
          <stop stopColor="#b8adff" />
          <stop offset="1" stopColor="#7855ff" />
        </linearGradient>
        <linearGradient id="side" x2=".8" y2=".9">
          <stop stopColor="#9f86ff" />
          <stop offset="1" stopColor="#4930d6" />
        </linearGradient>
      </defs>
      <path fill="url(#top)" d="M19 1 36 10 19 20 2 10Z" />
      <path fill="url(#side)" d="M2 10 19 20V37L2 27Z" />
      <path fill="#4d33c7" d="M19 20 36 10V27L19 37Z" />
      <path fill="white" d="m19 7 7.8 4.2-7.8 4.5-7.8-4.5Zm-12 11 7.7 4.5v5L7 23Z" />
    </svg>
  );
}
export function Tool({ icon, label, onClick }: { icon: string; label: string; onClick: () => void }) {
  return (
    <button type="button" className="tool" aria-label={label} title={label} onClick={onClick}>
      <Icon name={icon} />
    </button>
  );
}
