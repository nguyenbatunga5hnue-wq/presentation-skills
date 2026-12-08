import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig, Easing, staticFile, delayRender, continueRender } from "remotion";


/* the deck's palette for this topic */
export const C = {
  ink: "#10222B",
  teal: "#0B7285",
  tealSoft: "#DDF1F3",
  orange: "#E8590C",
  cream: "#F6F1E7",
  yellow: "#F2B84B",
  green: "#18794E",
  red: "#C92A2A",
  grey: "#ADB5BD",
  paper: "#FFFFFF",
};

/* Be Vietnam Pro from public/ (600 and 800), loaded once before the first frame */
export const fontFamily = "BVP";
const fontHandle = delayRender("Loading Be Vietnam Pro");
Promise.all(
  [["bvp1.ttf", "600"], ["bvp2.ttf", "800"]].map(([file, weight]) =>
    new FontFace(fontFamily, `url(${staticFile(file)})`, { weight }).load().then((ff) => document.fonts.add(ff)),
  ),
).then(() => continueRender(fontHandle));

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/* 0 → 1 between two frames, eased */
export const useRamp = (from: number, to: number) => {
  const f = useCurrentFrame();
  return interpolate(f, [from, to], [0, 1], { ...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1) });
};

/* a springy 0 → 1 that starts at a given frame */
export const usePop = (at: number, damping = 12) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: f - at, fps, config: { damping } });
};

/* a caption pill at the bottom: slides in at `from`, fades out at `to` */
export const Caption: React.FC<{ from: number; to: number; children: React.ReactNode; color?: string }> = ({ from, to, children, color = C.ink }) => {
  const f = useCurrentFrame();
  const inn = interpolate(f, [from, from + 12], [0, 1], { ...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1) });
  const out = interpolate(f, [to - 8, to], [1, 0], clamp);
  return (
    <div
      style={{
        position: "absolute",
        left: 64,
        bottom: 48,
        opacity: Math.min(inn, out),
        translate: `0px ${(1 - inn) * 40}px`,
        background: color,
        color: "#fff",
        fontFamily,
        fontWeight: 800,
        fontSize: 46,
        padding: "16px 32px",
        borderRadius: 22,
        boxShadow: "0 10px 30px rgba(16,34,43,.25)",
      }}
    >
      {children}
    </div>
  );
};

/* an English term chip that pops in */
export const Term: React.FC<{ at: number; x: number; y: number; children: React.ReactNode; color?: string }> = ({ at, x, y, children, color = C.teal }) => {
  const p = usePop(at, 10);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        scale: String(p),
        opacity: Math.min(1, p * 2),
        fontFamily,
        fontWeight: 800,
        fontSize: 36,
        color,
        background: "#fff",
        border: `4px solid ${color}`,
        borderRadius: 999,
        padding: "8px 26px",
        boxShadow: "0 8px 20px rgba(16,34,43,.15)",
      }}
    >
      {children}
    </div>
  );
};

/* a simple flat person (head + shoulders), origin at bottom centre */
export const Person: React.FC<{ x: number; y: number; s?: number; shirt?: string; skin?: string; hair?: string }> = ({ x, y, s = 1, shirt = C.teal, skin = "#F1C7A1", hair = "#2B1D14" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-46 0V-50Q-46 -84 -14 -88H14Q46 -84 46 -50V0Z" fill={shirt} />
    <rect x={-8} y={-102} width={16} height={18} fill={skin} />
    <ellipse cx={0} cy={-122} rx={22} ry={25} fill={skin} />
    <path d="M-22 -124Q-24 -152 0 -152Q24 -152 22 -124Q17 -140 0 -141Q-16 -141 -22 -124Z" fill={hair} />
    <circle cx={-8} cy={-122} r={2.6} fill={C.ink} />
    <circle cx={8} cy={-122} r={2.6} fill={C.ink} />
    <path d="M-7 -110Q0 -104 7 -110" stroke={C.ink} strokeWidth={2.4} fill="none" strokeLinecap="round" />
  </g>
);

export const clampOpts = clamp;
