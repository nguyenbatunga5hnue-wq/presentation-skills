import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { C, Caption, Term, Person, usePop, clampOpts, fontFamily } from "./lib";

/* toll booth: every car stops and pays → electronic gantry: cars glide through → the collector moves to a monitoring job */
const Car: React.FC<{ x: number; color: string }> = ({ x, color }) => (
  <g transform={`translate(${x} 0)`}>
    <path d="M-110 560V520Q-104 498 -70 494L-40 462Q-30 452 -10 452H44Q66 452 78 470L96 494Q118 498 120 520V560Z" fill={color} />
    <path d="M-30 468H6V494H-56ZM16 468H44Q56 468 64 480L72 494H16Z" fill="#DDF1F3" />
    {[-62, 70].map((w) => (
      <g key={w} transform={`translate(${w} 562) rotate(${x * 1.4})`}>
        <circle r={22} fill={C.ink} />
        <circle r={9} fill={C.grey} />
        <path d="M0 -9V9" stroke={C.ink} strokeWidth={3} />
      </g>
    ))}
  </g>
);

export const Automation: React.FC = () => {
  const f = useCurrentFrame();
  const colors = [C.orange, C.teal, C.yellow];
  /* scene A: stop-and-pay, one car every 38 frames */
  const carA = (k: number) => interpolate(f - 38 * k, [0, 26, 46, 72], [-260, 560, 560, 1500], clampOpts);
  const barrier = (k: number) => interpolate(f - 38 * k, [36, 44, 54, 60], [0, -72, -72, 0], clampOpts);
  const bar = Math.min(...[0, 1, 2].map(barrier));
  const sceneB = interpolate(f, [112, 128], [0, 1], clampOpts);
  /* scene B: no stopping */
  const carB = (k: number) => interpolate(f - 126 - 22 * k, [0, 52], [-260, 1500], clampOpts);
  const gantry = usePop(122, 11);
  const monitor = usePop(178, 12);
  const dash = (f * 9) % 120;
  const blink = Math.round(f / 6) % 2;
  return (
    <AbsoluteFill style={{ background: C.cream }}>
      <svg viewBox="0 0 1280 720" width={1280} height={720}>
        {/* city and road */}
        {[80, 230, 980, 1120].map((x, i) => (
          <rect key={x} x={x} y={260 - i * 30} width={110} height={190 + i * 30} fill="#E3D7C4" />
        ))}
        <rect x={0} y={450} width={1280} height={170} fill="#5C6B73" />
        <path d={`M${-dash} 535H1400`} stroke="#fff" strokeWidth={8} strokeDasharray="60 60" />
        <rect x={0} y={620} width={1280} height={100} fill="#CFC3AE" />

        {/* scene A: the booth and its collector */}
        <g opacity={1 - sceneB}>
          <rect x={640} y={300} width={150} height={160} rx={10} fill={C.paper} stroke={C.ink} strokeWidth={6} />
          <rect x={660} y={320} width={110} height={70} rx={6} fill={C.tealSoft} />
          <path d="M625 300H805L790 270H640Z" fill={C.orange} />
          <svg x={660} y={250} width={110} height={140} viewBox="-55 -150 110 150" overflow="visible">
            <Person x={0} y={0} s={0.55} shirt={C.teal} />
          </svg>
          <g transform={`translate(640 470) rotate(${bar})`}>
            <rect x={-200} y={-8} width={200} height={16} rx={8} fill={C.red} />
            <rect x={-160} y={-8} width={30} height={16} fill="#fff" />
            <rect x={-90} y={-8} width={30} height={16} fill="#fff" />
          </g>
        </g>
        {f < 126 && [2, 1, 0].map((k) => <Car key={k} x={carA(k)} color={colors[k]} />)}

        {/* scene B: electronic gantry */}
        <g opacity={sceneB} transform={`translate(640 440) scale(${gantry}) translate(-640 -440)`}>
          <rect x={360} y={250} width={22} height={200} fill={C.ink} />
          <rect x={900} y={250} width={22} height={200} fill={C.ink} />
          <rect x={340} y={232} width={600} height={56} rx={10} fill={C.teal} />
          <text x={640} y={272} textAnchor="middle" fill="#fff" style={{ fontFamily, fontWeight: 800, fontSize: 34 }}>
            ETC
          </text>
          <circle cx={540} cy={312} r={14} fill={blink ? "#40C057" : "#2B8A3E"} />
          <circle cx={740} cy={312} r={14} fill={blink ? "#2B8A3E" : "#40C057"} />
        </g>
        {f >= 126 && [0, 1, 2, 3].map((k) => <Car key={k} x={carB(k)} color={colors[k % 3]} />)}

        {/* the collector's new job: watching the system */}
        <g opacity={Math.min(1, monitor * 1.5)} transform={`translate(1060 150) scale(${monitor}) translate(-1060 -150)`}>
          <rect x={930} y={40} width={300} height={200} rx={18} fill={C.paper} stroke={C.ink} strokeWidth={6} />
          <rect x={950} y={60} width={150} height={100} rx={8} fill={C.ink} />
          <path d={`M960 140L990 ${120 - (f % 30)}L1020 130L1050 100L1090 110`} stroke="#40C057" strokeWidth={5} fill="none" />
          <svg x={1110} y={90} width={110} height={140} viewBox="-55 -150 110 150" overflow="visible">
            <Person x={0} y={0} s={0.6} shirt={C.teal} />
          </svg>
        </g>
      </svg>
      <Caption from={8} to={118}>Người thu tiền từng xe</Caption>
      <Caption from={128} to={182} color={C.teal}>Thu phí không dừng</Caption>
      <Caption from={186} to={240} color={C.orange}>Mất việc này, có việc khác?</Caption>
      <Term at={140} x={64} y={60}>automation</Term>
      <Term at={196} x={64} y={140} color={C.orange}>job displacement</Term>
    </AbsoluteFill>
  );
};
