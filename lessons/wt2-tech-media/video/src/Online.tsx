import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { C, Caption, Term, Person, usePop, clampOpts, fontFamily } from "./lib";

/* the daily commute (clock spinning) → the same work from a laptop at home → one tile drops out: no device, no internet */
export const Online: React.FC = () => {
  const f = useCurrentFrame();
  const out = interpolate(f, [104, 124], [0, 1], clampOpts);
  const t = interpolate(f, [10, 96], [0, 1], clampOpts);
  /* scooter along the road from home (x 200) to office (x 1080), bobbing */
  const sx = 200 + 880 * t;
  const sy = 470 + Math.sin(f / 3) * 3;
  const hours = usePop(56, 10);
  const laptop = usePop(118, 13);
  const drop = interpolate(f, [176, 190], [0, 1], clampOpts);
  const faces = [
    { shirt: C.teal, skin: "#F1C7A1" },
    { shirt: C.orange, skin: "#D9A47A" },
    { shirt: C.green, skin: "#F3CDA8" },
    { shirt: "#8E3FB0", skin: "#E7B48C" },
  ];
  return (
    <AbsoluteFill style={{ background: C.cream }}>
      <svg viewBox="0 0 1280 720" width={1280} height={720}>
        {/* scene A: home → office */}
        <g opacity={1 - out} transform={`translate(0 ${out * 60})`}>
          <path d="M120 400L200 330L280 400V500H120Z" fill={C.orange} />
          <rect x={180} y={440} width={40} height={60} fill={C.ink} />
          <rect x={1010} y={230} width={150} height={270} fill={C.teal} />
          {[0, 1, 2, 3].map((r) => [0, 1].map((c) => <rect key={`${r}${c}`} x={1032 + c * 60} y={255 + r * 58} width={44} height={36} fill={C.tealSoft} />))}
          <rect x={120} y={500} width={1040} height={40} rx={20} fill="#5C6B73" />
          <g transform={`translate(${sx} ${sy})`}>
            <circle cx={-26} cy={26} r={16} fill={C.ink} />
            <circle cx={30} cy={26} r={16} fill={C.ink} />
            <path d="M-40 14H40L30 -10H-10Z" fill={C.yellow} />
            <svg x={-40} y={-120} width={80} height={110} viewBox="-55 -150 110 150" overflow="visible">
              <Person x={0} y={0} s={0.65} shirt={C.teal} />
            </svg>
          </g>
          {/* the clock in the corner spins as time is lost on the road */}
          <g transform="translate(640 200)">
            <circle r={90} fill="#fff" stroke={C.ink} strokeWidth={8} />
            <path d="M0 0V-62" stroke={C.ink} strokeWidth={8} strokeLinecap="round" transform={`rotate(${f * 14})`} />
            <path d="M0 0H42" stroke={C.orange} strokeWidth={8} strokeLinecap="round" transform={`rotate(${f * 1.2})`} />
            <circle r={9} fill={C.ink} />
          </g>
          <g transform={`translate(490 320) scale(${hours})`}>
            <rect x={0} y={-10} width={300} height={80} rx={40} fill={C.orange} />
            <text x={150} y={44} textAnchor="middle" fill="#fff" style={{ fontFamily, fontWeight: 800, fontSize: 40 }}>
              1–2 giờ / ngày
            </text>
          </g>
        </g>

        {/* scene B: a video call on a laptop at home */}
        <g opacity={out} transform={`translate(640 380) scale(${0.6 + 0.4 * laptop}) translate(-640 -380)`}>
          <rect x={300} y={120} width={680} height={420} rx={24} fill={C.ink} />
          <rect x={250} y={540} width={780} height={34} rx={14} fill="#495057" />
          {faces.map((p, i) => {
            const x = 324 + (i % 2) * 320;
            const y = 144 + Math.floor(i / 2) * 192;
            const off = i === 3 ? drop : 0;
            return (
              <g key={i}>
                <rect x={x} y={y} width={312} height={180} rx={12} fill={off ? "#343A40" : C.tealSoft} />
                <g opacity={1 - off}>
                  <svg x={x + 96} y={y + 20} width={120} height={160} viewBox="-55 -150 110 150" overflow="visible">
                    <Person x={0} y={0} s={0.95} shirt={p.shirt} skin={p.skin} />
                  </svg>
                </g>
                {i === 3 && (
                  <g opacity={off} transform={`translate(${x + 156} ${y + 92})`}>
                    <path d="M-44 -6Q0 -46 44 -6M-28 10Q0 -16 28 10M-12 26Q0 16 12 26" stroke="#ADB5BD" strokeWidth={8} fill="none" strokeLinecap="round" />
                    <path d="M-46 -40L46 46" stroke={C.red} strokeWidth={10} strokeLinecap="round" />
                  </g>
                )}
              </g>
            );
          })}
        </g>
      </svg>
      <Caption from={8} to={104}>Mỗi ngày trên đường đi làm</Caption>
      <Caption from={126} to={176} color={C.teal}>Làm việc & học từ xa</Caption>
      <Caption from={186} to={240} color={C.orange}>Ai không có máy, không có mạng?</Caption>
      <Term at={136} x={64} y={60}>remote working</Term>
      <Term at={196} x={64} y={140} color={C.orange}>digital divide</Term>
    </AbsoluteFill>
  );
};
