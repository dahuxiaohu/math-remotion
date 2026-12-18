import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {theme} from '../../core/theme';

const c = theme.cartoon;

const Cloud: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill={c.cloud} opacity={0.95}>
    <ellipse cx={0} cy={0} rx={70} ry={30} />
    <circle cx={-30} cy={-14} r={32} />
    <circle cx={20} cy={-26} r={40} />
    <circle cx={55} cy={-6} r={26} />
  </g>
);

const Tree: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-9} y={-30} width={18} height={40} rx={4} fill={c.trunk} />
    <circle cx={0} cy={-60} r={40} fill={c.tree} />
    <circle cx={-26} cy={-40} r={28} fill={c.tree} />
    <circle cx={26} cy={-40} r={28} fill={c.tree} />
    <circle cx={-10} cy={-74} r={16} fill={c.treeLight} />
  </g>
);

const seeded = (i: number) => {
  const v = Math.sin(i * 91.7 + 17.3) * 43758.5453;
  return v - Math.floor(v);
};

/** 小花只撒在跑道下方的草地上，避开字幕区域（约 y 1480–1660） */
const flowers = Array.from({length: 46})
  .map((_, i) => ({
    x: 30 + seeded(i) * 1020,
    y: 1250 + seeded(i + 50) * 640,
    color: ['#ff8787', '#ffd43b', '#ffffff', '#da77f2'][i % 4],
    s: 0.7 + seeded(i + 99) * 0.6,
  }))
  .filter((f) => f.y < 1470 || f.y > 1670);

const flagColors = ['#ff6b6b', '#ffd43b', '#4dabf7', '#69db7c', '#da77f2'];

/** 森林运动会背景：天空、太阳、云、远山、树、草地、彩旗、小花（竖屏 1080×1920） */
export const ForestBackground: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const drift = (base: number, speed: number) => ((base + frame * speed) % (width + 400)) - 200;

  return (
    <AbsoluteFill>
      <svg width={width} height={height} viewBox="0 0 1080 1920">
        <defs>
          <linearGradient id="fb-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={c.skyTop} />
            <stop offset="1" stopColor={c.skyBottom} />
          </linearGradient>
          <linearGradient id="fb-grass" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={c.grassTop} />
            <stop offset="1" stopColor={c.grassBottom} />
          </linearGradient>
        </defs>
        <rect x={0} y={0} width={1080} height={470} fill="url(#fb-sky)" />
        {/* 太阳 */}
        <g transform={`translate(960 190) rotate(${frame * 0.4})`}>
          {Array.from({length: 12}).map((_, i) => (
            <rect key={i} x={-5} y={-98} width={10} height={26} rx={5} fill={c.sun} transform={`rotate(${i * 30})`} />
          ))}
        </g>
        <circle cx={960} cy={190} r={58} fill={c.sun} stroke="#fab005" strokeWidth={6} />
        <Cloud x={drift(100, 0.35)} y={300} s={0.9} />
        <Cloud x={drift(700, 0.25)} y={360} s={0.7} />
        <Cloud x={drift(1150, 0.3)} y={250} s={0.6} />
        {/* 远山 */}
        <path d="M 0 440 Q 180 330 380 420 T 760 400 T 1080 410 V 520 H 0 Z" fill={c.hillFar} />
        <path d="M 0 470 Q 260 400 520 460 T 1080 450 V 540 H 0 Z" fill={c.hillNear} />
        {[40, 170, 300, 860, 990].map((x, i) => (
          <Tree key={x} x={x} y={470 + (i % 2) * 8} s={0.75 + (i % 3) * 0.12} />
        ))}
        <rect x={0} y={460} width={1080} height={1460} fill="url(#fb-grass)" />
        {/* 草地上的条纹 */}
        {Array.from({length: 8}).map((_, i) => (
          <rect key={i} x={0} y={520 + i * 180} width={1080} height={90} fill="#ffffff" opacity={0.05} />
        ))}
        {flowers.map((f, i) => (
          <g key={i} transform={`translate(${f.x} ${f.y}) scale(${f.s})`}>
            {[0, 72, 144, 216, 288].map((a) => (
              <circle key={a} cx={0} cy={-8} r={6} fill={f.color} transform={`rotate(${a})`} />
            ))}
            <circle cx={0} cy={0} r={5} fill="#fab005" />
          </g>
        ))}
        {/* 彩旗 */}
        <path d="M -10 38 Q 540 110 1090 38" stroke={c.ink} strokeWidth={3} fill="none" />
        {Array.from({length: 15}).map((_, i) => {
          const t = (i + 0.5) / 15;
          const x = -10 + t * 1100;
          const y = 38 + 4 * t * (1 - t) * 72 - 2;
          const sway = Math.sin(frame / 10 + i) * 4;
          return (
            <path
              key={i}
              d={`M ${x - 26} ${y} L ${x + 26} ${y} L ${x + sway} ${y + 52} Z`}
              fill={flagColors[i % flagColors.length]}
              stroke={c.ink}
              strokeWidth={2}
            />
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
