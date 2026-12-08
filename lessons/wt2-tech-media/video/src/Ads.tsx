import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { C, Caption, Term, usePop, clampOpts, fontFamily } from "./lib";

/* a feed scrolls → an ad that "knows" you stops in the middle → tap → the cart fills, the wallet empties */
export const Ads: React.FC = () => {
  const f = useCurrentFrame();
  const scroll = interpolate(f, [0, 60], [0, 360], clampOpts);
  const ad = usePop(52, 12);
  const tap = interpolate(f, [104, 120], [0, 1], clampOpts);
  const cart = usePop(112, 9);
  const bag = (k: number) => interpolate(f, [126 + 16 * k, 144 + 16 * k], [0, 1], clampOpts);
  const coin = (k: number) => interpolate(f, [160 + 10 * k, 196 + 10 * k], [0, 1], clampOpts);
  const wallet = interpolate(f, [160, 230], [1, 0.55], clampOpts);
  const pulse = 1 + 0.05 * Math.sin(f / 4);
  return (
    <AbsoluteFill style={{ background: C.cream }}>
      <svg viewBox="0 0 1280 720" width={1280} height={720}>
        {/* the phone and its feed */}
        <rect x={600} y={40} width={330} height={620} rx={44} fill={C.ink} />
        <svg x={620} y={80} width={290} height={540} viewBox="0 0 290 540">
          <rect width={290} height={540} fill="#F1F3F5" />
          <g transform={`translate(0 ${-scroll})`}>
            {[0, 1, 2, 3, 4, 5, 6].map((k) => (
              <g key={k} transform={`translate(14 ${20 + k * 150})`}>
                <rect width={262} height={132} rx={14} fill="#fff" />
                <circle cx={28} cy={28} r={14} fill={C.grey} />
                <rect x={52} y={20} width={120} height={14} rx={7} fill="#DEE2E6" />
                <rect x={16} y={56} width={230} height={60} rx={8} fill="#E9ECEF" />
              </g>
            ))}
          </g>
          {/* the ad: shoes the app thinks you want */}
          <g opacity={Math.min(1, ad * 1.4)} transform={`translate(145 260) scale(${ad}) translate(-145 -260)`}>
            <rect x={10} y={130} width={270} height={270} rx={18} fill="#fff" stroke={C.orange} strokeWidth={6} />
            <text x={30} y={168} fill={C.orange} style={{ fontFamily, fontWeight: 800, fontSize: 20 }}>
              Gợi ý cho em
            </text>
            <path d="M60 300Q70 230 120 236L150 262Q190 270 230 284Q244 296 236 312H64Z" fill={C.teal} />
            <path d="M64 312H236" stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
            <g transform={`translate(145 360) scale(${pulse})`}>
              <rect x={-90} y={-24} width={180} height={48} rx={24} fill={C.orange} />
              <text x={0} y={9} textAnchor="middle" fill="#fff" style={{ fontFamily, fontWeight: 800, fontSize: 24 }}>
                Mua ngay
              </text>
            </g>
          </g>
        </svg>
        {/* the tap */}
        <circle cx={765} cy={440} r={20 + 60 * tap} fill="none" stroke={C.orange} strokeWidth={6} opacity={tap > 0 && tap < 1 ? 1 - tap : 0} />

        {/* the cart fills */}
        <g transform={`translate(1110 420) scale(${cart})`}>
          <path d="M-130 -90H-100L-70 40H90L120 -60H-90" fill="none" stroke={C.ink} strokeWidth={12} strokeLinejoin="round" strokeLinecap="round" />
          <circle cx={-50} cy={80} r={16} fill={C.ink} />
          <circle cx={70} cy={80} r={16} fill={C.ink} />
          {[0, 1, 2].map((k) => (
            <g key={k} transform={`translate(${-40 + k * 50} ${interpolate(bag(k), [0, 1], [-300, -20])})`} opacity={bag(k) > 0 ? 1 : 0}>
              <rect x={-22} y={-30} width={44} height={50} rx={6} fill={[C.orange, C.teal, C.yellow][k]} />
              <path d="M-10 -30Q0 -50 10 -30" stroke={C.ink} strokeWidth={4} fill="none" />
            </g>
          ))}
        </g>
        {/* the wallet empties */}
        <g transform={`translate(200 470) scale(${wallet})`}>
          <rect x={-90} y={-60} width={180} height={120} rx={18} fill="#8A5A34" />
          <rect x={30} y={-20} width={70} height={40} rx={10} fill="#6B4429" />
        </g>
        {[0, 1, 2, 3].map((k) => {
          const p = coin(k);
          return (
            <circle
              key={k}
              cx={interpolate(p, [0, 1], [200, 1080])}
              cy={470 - Math.sin(p * Math.PI) * 260}
              r={22}
              fill={C.yellow}
              stroke={C.ink}
              strokeWidth={4}
              opacity={p > 0 && p < 1 ? 1 : 0}
            />
          );
        })}
      </svg>
      <Caption from={8} to={104}>App biết em thích gì</Caption>
      <Caption from={112} to={240} color={C.orange}>Bấm là mua: mua sắm bốc đồng</Caption>
      <Term at={70} x={64} y={60}>targeted advertising</Term>
      <Term at={150} x={64} y={140} color={C.orange}>impulse buying</Term>
    </AbsoluteFill>
  );
};
