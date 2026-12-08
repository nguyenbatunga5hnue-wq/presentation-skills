import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { C, Caption, Term, usePop, clampOpts } from "./lib";

/* free apps → your data flows to the company's servers → a breach scatters it → a law shields it */
const Icon: React.FC<{ k: number }> = ({ k }) => {
  if (k === 0) return <path d="M0 -26a18 18 0 0 1 18 18c0 14-18 30-18 30s-18-16-18-30a18 18 0 0 1 18-18z" fill={C.red} />;
  if (k === 1)
    return (
      <g>
        <rect x={-22} y={-18} width={44} height={36} rx={6} fill={C.teal} />
        <circle cx={-6} cy={-4} r={6} fill="#fff" />
        <path d="M-22 14L-2 -2L22 14Z" fill="#fff" />
      </g>
    );
  if (k === 2)
    return (
      <g>
        <circle cx={0} cy={-8} r={10} fill={C.orange} />
        <path d="M-18 20a18 16 0 0 1 36 0z" fill={C.orange} />
      </g>
    );
  return <path d="M0 18L-20 -2a11 11 0 0 1 20 -14a11 11 0 0 1 20 14z" fill="#E64980" />;
};

export const Apps: React.FC = () => {
  const f = useCurrentFrame();
  const apps = [0, 1, 2, 3].map((k) => usePop(6 + 6 * k, 11));
  const flowOn = f >= 40 && f < 130;
  const breach = interpolate(f, [130, 140], [0, 1], clampOpts);
  const shield = usePop(184, 11);
  const shake = f >= 130 && f < 150 ? Math.sin(f * 2.4) * 8 : 0;
  return (
    <AbsoluteFill style={{ background: C.cream }}>
      <svg viewBox="0 0 1280 720" width={1280} height={720}>
        {/* the phone with free apps */}
        <rect x={180} y={120} width={280} height={520} rx={40} fill={C.ink} />
        <rect x={200} y={160} width={240} height={440} rx={12} fill="#F1F3F5" />
        {[0, 1, 2, 3].map((k) => (
          <g key={k} transform={`translate(${262 + (k % 2) * 116} ${250 + Math.floor(k / 2) * 130}) scale(${apps[k]})`}>
            <rect x={-44} y={-44} width={88} height={88} rx={22} fill={[C.teal, C.orange, C.green, "#8E3FB0"][k]} />
            <g transform="scale(1.2)">
              <Icon k={(k + 1) % 4} />
            </g>
          </g>
        ))}
        {/* the company's server */}
        <g transform={`translate(${960 + shake} 330)`}>
          <rect x={-130} y={-150} width={260} height={300} rx={20} fill={breach > 0 && f < 184 ? "#FFE3E3" : "#fff"} stroke={C.ink} strokeWidth={8} />
          {[0, 1, 2].map((r) => (
            <g key={r}>
              <rect x={-100} y={-120 + r * 92} width={200} height={66} rx={10} fill={C.tealSoft} />
              <circle cx={70} cy={-87 + r * 92} r={9} fill={Math.round(f / 5 + r) % 2 ? "#40C057" : "#2B8A3E"} />
            </g>
          ))}
          {/* the crack */}
          <path d="M-20 -150L10 -80L-16 -20L18 40L-8 150" stroke={C.red} strokeWidth={10} fill="none" strokeLinejoin="round" opacity={f >= 130 && f < 184 ? 1 : 0} />
        </g>
        {/* data flows: icons travel along an arc from the phone to the server */}
        {flowOn &&
          [0, 1, 2, 3, 4, 5, 6, 7].map((k) => {
            const p = ((f - 40 - k * 11) % 44) / 44;
            if (f - 40 - k * 11 < 0) return null;
            return (
              <g key={k} transform={`translate(${interpolate(p, [0, 1], [420, 860])} ${330 - Math.sin(p * Math.PI) * 180}) scale(1.3)`} opacity={p < 0.9 ? 1 : (1 - p) * 10}>
                <Icon k={k % 4} />
              </g>
            );
          })}
        {/* the leak: data scatters out of the server */}
        {f >= 132 &&
          [0, 1, 2, 3, 4, 5, 6, 7].map((k) => {
            const p = interpolate(f, [132, 190], [0, 1], clampOpts);
            const a = (k / 8) * Math.PI * 2;
            return (
              <g key={k} transform={`translate(${960 + Math.cos(a) * 340 * p} ${330 + Math.sin(a) * 260 * p}) scale(1.2)`} opacity={1 - p}>
                <Icon k={k % 4} />
              </g>
            );
          })}
        {/* the shield: a data-protection law */}
        <g transform={`translate(960 330) scale(${shield})`} opacity={Math.min(1, shield * 1.5)}>
          <path d="M0 -190L160 -130V-10C160 100 80 170 0 200C-80 170 -160 100 -160 -10V-130Z" fill={C.teal} opacity={0.92} />
          <path d="M-60 0L-15 45L70 -50" stroke="#fff" strokeWidth={22} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </svg>
      <Caption from={8} to={128}>App miễn phí: em trả bằng dữ liệu</Caption>
      <Caption from={134} to={184} color={C.red}>Rò rỉ: không lấy lại được</Caption>
      <Caption from={190} to={240} color={C.teal}>Cần luật bảo vệ dữ liệu</Caption>
      <Term at={60} x={64} y={60}>personal data</Term>
      <Term at={140} x={64} y={140} color={C.red}>data breach</Term>
    </AbsoluteFill>
  );
};
