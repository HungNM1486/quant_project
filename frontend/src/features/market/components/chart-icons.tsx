const dot = (x: number, y: number) => `M${x - 2} ${y}a2 2 0 1 0 4 0a2 2 0 1 0-4 0`;
const EYE = "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0";

const PATHS: Record<string, string> = {
  segment: `${dot(5, 19)}M6.5 17.5l11-11${dot(19, 5)}`,
  rayLine: `${dot(5, 19)}M6.5 17.5l3-3${dot(11, 13)}M12.5 11.5L21 3`,
  straightLine: `M3 21L21 3${dot(9, 15)}${dot(15, 9)}`,
  horizontalSegment: `${dot(4, 12)}M6 12h12${dot(20, 12)}`,
  horizontalRayLine: `${dot(5, 12)}M7 12h15`,
  horizontalStraightLine: `M2 12h20${dot(12, 12)}`,
  verticalSegment: `${dot(12, 4)}M12 6v12${dot(12, 20)}`,
  verticalRayLine: `${dot(12, 19)}M12 17V2`,
  verticalStraightLine: `M12 2v20${dot(12, 12)}`,
  priceLine: `${dot(5, 14)}M7 14h8l3-3h4v6h-4l-3-3`,
  parallelStraightLine: "M3 15L15 3M9 21L21 9",
  priceChannelLine: "M3 12l9-9M6 18L18 6M12 21l9-9",
  fibonacciLine: "M3 4h18M3 9h18M3 14h18M3 20h18",
  simpleAnnotation: "M12 21v-8M5 3h14v10H5z",
  simpleTag: "M3 12h8l4-5h7v10h-7l-4-5",
  brush: "M3 20c4 0 3-5 7-5l9-11 2 2-9 11",
  indicators: "M3 17l5-6 4 3 4-7 5 5M3 21h18",
  candle: "M7 3v4M7 17v4M4 7h6v10H4zM17 5v3M17 15v4M14.5 8h5v7h-5z",
  magnet: "M5 4v8a7 7 0 0 0 14 0V4h-4v8a3 3 0 0 1-6 0V4zM5 8h4M15 8h4",
  lock: "M6 11h12v10H6zM8 11V8a4 4 0 0 1 8 0v3",
  unlock: "M6 11h12v10H6zM8 11V8a4 4 0 0 1 8 0",
  eye: EYE,
  eyeOff: `${EYE}M4 4l16 16`,
  trash: "M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6",
  camera: "M4 8h4l2-3h4l2 3h4v11H4zM8.5 13a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0-7 0",
  fullscreen: "M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5",
  chevron: "M9 6l6 6-6 6",
  list: "M9 6h12M9 12h12M9 18h12M3 6h1M3 12h1M3 18h1",
};

export function ChartIcon({ name }: { name: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={PATHS[name] ?? PATHS.segment} />
    </svg>
  );
}
