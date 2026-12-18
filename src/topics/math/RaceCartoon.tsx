import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {theme} from '../../core/theme';
import {cueFrame, type Cue} from '../../core/timing';
import type {RaceVisual} from '../../core/types';
import {Bear, Bubble, Confetti, Owl, Pill, Rabbit} from '../../styles/cartoon/Characters';

const c = theme.cartoon;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ease = {...clamp, easing: Easing.inOut(Easing.cubic)};

/* 跑道几何（画布 1080×1920）：左边一个半圆弯道，下方直道通向终点 */
const CX = 440;
const CY = 830;
const R_IN = 200;
const LANE = 80;
/** 内道、外道运动员跑的线 */
const R1 = R_IN + LANE / 2;
const R2 = R_IN + LANE * 1.5;
const R_OUT = R_IN + LANE * 2;
const X_FIN = 960;
const X_END = 1040;
const STUB = 80;
const STRAIGHT = X_FIN - CX;
/** 外道提前量：π × 跑道宽（画面上的像素，对应 π×1.25 米） */
const STAGGER = Math.PI * LANE;
const total = (R: number) => Math.PI * R + STRAIGHT;

/** 跑道上距起点 s 的位置；dir 为水平移动方向（-1 向左） */
const pos = (R: number, s: number) => {
  if (s < 0) return {x: CX - s, y: CY - R, dir: -1};
  if (s <= Math.PI * R) {
    const th = -Math.PI / 2 - s / R;
    return {x: CX + R * Math.cos(th), y: CY + R * Math.sin(th), dir: Math.sin(th) < 0 ? -1 : 1};
  }
  return {x: CX + (s - Math.PI * R), y: CY + R, dir: 1};
};

/** 沿跑道从 s0 到 s1 的路径 */
const laneD = (R: number, s0: number, s1: number) => {
  const p0 = pos(R, s0);
  let d = `M ${p0.x} ${p0.y}`;
  if (s0 < 0) d += ` L ${CX} ${CY - R}`;
  const a0 = Math.max(0, s0);
  const a1 = Math.min(Math.PI * R, s1);
  if (a1 > a0) {
    const p1 = pos(R, a1);
    d += ` A ${R} ${R} 0 0 0 ${p1.x} ${p1.y}`;
  }
  if (s1 > Math.PI * R) {
    const p2 = pos(R, s1);
    d += ` L ${p2.x} ${p2.y}`;
  }
  return d;
};

const Track: React.FC<{opacity?: number; staggerOpacity?: number}> = ({opacity = 1, staggerOpacity = 0}) => {
  const outline = [
    `M ${CX + STUB} ${CY - R_OUT}`,
    `L ${CX} ${CY - R_OUT}`,
    `A ${R_OUT} ${R_OUT} 0 0 0 ${CX} ${CY + R_OUT}`,
    `L ${X_END} ${CY + R_OUT}`,
    `L ${X_END} ${CY + R_IN}`,
    `L ${CX} ${CY + R_IN}`,
    `A ${R_IN} ${R_IN} 0 0 1 ${CX} ${CY - R_IN}`,
    `L ${CX + STUB} ${CY - R_IN}`,
    'Z',
  ].join(' ');
  const th = -Math.PI / 2 - STAGGER / R2;
  return (
    <g opacity={opacity}>
      <path d={outline} fill={c.track} stroke={c.trackEdge} strokeWidth={12} strokeLinejoin="round" />
      {[R_IN, R_IN + LANE, R_OUT].map((R) => (
        <path
          key={R}
          d={`M ${CX + STUB} ${CY - R} L ${CX} ${CY - R} A ${R} ${R} 0 0 0 ${CX} ${CY + R} L ${X_END} ${CY + R}`}
          stroke={c.line}
          strokeWidth={5}
          fill="none"
          opacity={0.9}
        />
      ))}
      {/* 起跑线 */}
      <line x1={CX} y1={CY - R_OUT} x2={CX} y2={CY - R_IN} stroke={c.line} strokeWidth={9} />
      {/* 外道提前的起跑线 */}
      <line
        x1={CX + (R_IN + LANE) * Math.cos(th)}
        y1={CY + (R_IN + LANE) * Math.sin(th)}
        x2={CX + R_OUT * Math.cos(th)}
        y2={CY + R_OUT * Math.sin(th)}
        stroke={c.gold}
        strokeWidth={9}
        opacity={staggerOpacity}
      />
      {/* 终点格子线 */}
      {Array.from({length: 16}).map((_, i) => {
        const row = Math.floor(i / 2);
        const col = i % 2;
        return (
          <rect
            key={i}
            x={X_FIN - 20 + col * 20}
            y={CY + R_IN + row * 20}
            width={20}
            height={20}
            fill={(row + col) % 2 === 0 ? '#fff' : c.ink}
          />
        );
      })}
      <text x={X_END - 26} y={CY + R1 + 13} textAnchor="middle" fontSize={36} fontWeight={900} fill="#fff" opacity={0.85} fontFamily={theme.font}>
        1
      </text>
      <text x={X_END - 26} y={CY + R2 + 13} textAnchor="middle" fontSize={36} fontWeight={900} fill="#fff" opacity={0.85} fontFamily={theme.font}>
        2
      </text>
      <Pill x={CX - 100} y={CY - R_OUT - 34} text="起点" color={c.ink} size={28} />
      <Pill x={X_FIN} y={CY + R_OUT + 42} text="终点" color={c.ink} size={28} />
    </g>
  );
};

/** 把一段跑道描成彩色（用于高亮），p 为描出的比例 */
const Glow: React.FC<{d: string; length: number; color: string; p?: number; width?: number; opacity?: number}> = ({
  d,
  length,
  color,
  p = 1,
  width = 22,
  opacity = 1,
}) => (
  <g opacity={opacity}>
    <path d={d} stroke={color} strokeWidth={width + 16} opacity={0.3} fill="none" strokeLinecap="round" strokeDasharray={`${length} ${length + 10}`} strokeDashoffset={length * (1 - p)} />
    <path d={d} stroke={color} strokeWidth={width} fill="none" strokeLinecap="round" strokeDasharray={`${length} ${length + 10}`} strokeDashoffset={length * (1 - p)} />
  </g>
);

/** 两个运动员，按 y 排序画出前后遮挡 */
const Runners: React.FC<{
  frame: number;
  sRabbit: number;
  sBear: number;
  runningRabbit?: boolean;
  runningBear?: boolean;
  moodRabbit?: 'normal' | 'happy' | 'sad';
  moodBear?: 'normal' | 'happy' | 'sad';
  jump?: number;
}> = ({frame, sRabbit, sBear, runningRabbit, runningBear, moodRabbit = 'normal', moodBear = 'normal', jump = 0}) => {
  const pr = pos(R1, sRabbit);
  const pb = pos(R2, sBear);
  const jr = moodRabbit === 'happy' ? Math.abs(Math.sin(frame * 0.22)) * jump : 0;
  const jb = moodBear === 'happy' ? Math.abs(Math.sin(frame * 0.22 + 1)) * jump : 0;
  const rabbit = (
    <Rabbit key="r" x={pr.x} y={pr.y} frame={frame} scale={0.72} flip={pr.dir < 0} running={runningRabbit} mood={moodRabbit} jump={jr} bib="1" />
  );
  const bear = (
    <Bear key="b" x={pb.x} y={pb.y} frame={frame} scale={0.72} flip={pb.dir < 0} running={runningBear} mood={moodBear} jump={jb} bib="2" />
  );
  return <g>{pr.y >= pb.y ? [bear, rabbit] : [rabbit, bear]}</g>;
};

const OWL = {x: 760, y: 990};
/** 跑道下方的两行标签 */
const ROW1 = 1290;
const ROW2 = 1380;

export const RaceCartoon: React.FC<{visual: RaceVisual; cues: Cue[]}> = ({visual, cues}) => {
  const frame = useCurrentFrame();
  const at = (i: number) => cueFrame(cues, i, 15 + i * 75);
  const fade = (start: number, len = 12) => interpolate(frame, [start, start + len], [0, 1], clamp);

  let body: React.ReactNode = null;

  if (visual.scene === 'unfair') {
    // 同一起跑线出发，速度一样，内道的小兔先到
    const runStart = at(1) + 12;
    const runEnd = Math.max(runStart + 80, at(2) - 4);
    const v = total(R1) / (runEnd - runStart);
    const t = Math.max(0, frame - runStart);
    // 小兔到终点时两人都停下：小熊跑了一样远，还差 π×1.25 米
    const sR = Math.min(v * t, total(R1));
    const sB = sR;
    const rabbitDone = sR >= total(R1);
    const bearDone = rabbitDone;
    const gap = fade(runEnd, 15);
    body = (
      <>
        <Track />
        <g opacity={gap}>
          <Glow d={laneD(R2, total(R1), total(R2))} length={STAGGER} color={c.red} p={interpolate(frame, [runEnd, runEnd + 25], [0, 1], clamp)} />
        </g>
        <Owl x={OWL.x} y={OWL.y} frame={frame} scale={0.9} talking={frame >= at(1) && frame < at(1) + 40 || frame >= at(2) && frame < at(2) + 45} />
        <Runners
          frame={frame}
          sRabbit={sR}
          sBear={sB}
          runningRabbit={t > 0 && !rabbitDone}
          runningBear={t > 0 && !bearDone}
          moodRabbit={rabbitDone ? 'happy' : 'normal'}
          moodBear={rabbitDone ? 'sad' : 'normal'}
          jump={26}
        />
        <Bubble x={OWL.x - 20} y={OWL.y - 200} text="预备——跑！" frame={frame} start={at(1)} until={runStart + 50} />
        <Bubble x={OWL.x - 20} y={OWL.y - 200} text="这公平吗？" frame={frame} start={at(2)} />
        <Pill x={540} y={ROW1} text="同一条起跑线出发" color={c.blue} opacity={fade(at(0) + 10)} />
        <Pill x={540} y={ROW2} text="小兔到终点时，小熊还差一段！" color={c.red} opacity={gap} />
      </>
    );
  }

  if (visual.scene === 'curve') {
    const straight = (R: number) => laneD(R, Math.PI * R, Math.PI * R + STRAIGHT);
    const pStraight = interpolate(frame, [at(1), at(1) + 30], [0, 1], ease);
    const pArc = interpolate(frame, [at(2), at(2) + 35], [0, 1], ease);
    const ang = (-3 * Math.PI) / 4;
    body = (
      <>
        <Track />
        {/* 弯道和直道的分界线 */}
        <line
          x1={CX}
          y1={CY + R_IN - 20}
          x2={CX}
          y2={CY + R_OUT + 20}
          stroke="#fff"
          strokeWidth={6}
          strokeDasharray="14 10"
          opacity={fade(at(0) + 10)}
        />
        <Glow d={straight(R1)} length={STRAIGHT} color={c.green} p={pStraight} />
        <Glow d={straight(R2)} length={STRAIGHT} color={c.green} p={pStraight} />
        <Glow d={laneD(R1, 0, Math.PI * R1)} length={Math.PI * R1} color={c.blue} p={pArc} />
        <Glow d={laneD(R2, 0, Math.PI * R2)} length={Math.PI * R2} color={c.gold} p={pArc} />
        <g opacity={fade(at(2) + 30)} fontFamily={theme.font} fontWeight={900} fontSize={56} paintOrder="stroke" stroke={c.ink} strokeWidth={8}>
          <text x={CX - 150} y={CY + 20} textAnchor="middle" fill={c.blue}>短</text>
          <text x={CX + 400 * Math.cos(ang)} y={CY + 400 * Math.sin(ang) + 20} textAnchor="middle" fill={c.gold}>长</text>
        </g>
        <Runners frame={frame} sRabbit={0} sBear={0} />
        <Owl x={OWL.x} y={OWL.y} frame={frame} scale={0.9} talking={frame < at(1)} />
        <Bubble x={OWL.x - 20} y={OWL.y - 200} text="拆开看看！" frame={frame} start={at(0) + 5} until={at(2)} />
        <Bubble x={OWL.x - 20} y={OWL.y - 200} text="弯道不一样！" frame={frame} start={at(2) + 10} />
        <Pill x={540} y={ROW1} text="直道：两条一样长" color={c.green} opacity={fade(at(1) + 20)} />
        <Pill x={540} y={ROW2} text="弯道：外道更长！" color={c.gold} textColor={c.ink} opacity={fade(at(2) + 25)} />
      </>
    );
  }

  if (visual.scene === 'route') {
    const L = total(R1);
    const p = interpolate(frame, [at(0) + 5, at(0) + 75], [0, 1], ease);
    const tip = pos(R1, p * L);
    const ghost = fade(at(2), 15);
    body = (
      <>
        <Track />
        <Glow d={laneD(R1, 0, L)} length={L} color={c.gold} p={p} width={18} />
        {p > 0 && p < 1 ? <circle cx={tip.x} cy={tip.y} r={18} fill="#fff" stroke={c.ink} strokeWidth={4} /> : null}
        {/* 另外半圈：虚线表示不用跑 */}
        <g opacity={ghost}>
          {[R1, R2].map((R) => (
            <path
              key={R}
              d={`M ${CX} ${CY - R} A ${R} ${R} 0 0 1 ${CX} ${CY + R}`}
              stroke="#fff"
              strokeWidth={7}
              strokeDasharray="16 12"
              fill="none"
            />
          ))}
          <g stroke={c.red} strokeWidth={16} strokeLinecap="round">
            <line x1={CX + 120} y1={CY - 50} x2={CX + 220} y2={CY + 50} />
            <line x1={CX + 220} y1={CY - 50} x2={CX + 120} y2={CY + 50} />
          </g>
          <Pill x={CX + 170} y={CY + 120} text="这半圈不跑！" color={c.red} size={34} />
        </g>
        <Pill x={CX - 105} y={CY} text="半个圆" color={c.gold} textColor={c.ink} size={36} opacity={fade(at(1))} />
        <Pill x={540} y={ROW1} text="200 米 ＝ 一个弯道 ＋ 直道" color={c.blue} opacity={fade(at(0) + 70)} />
        <Pill x={540} y={ROW2} text="弯道是半圆" color={c.gold} textColor={c.ink} opacity={fade(at(1) + 10)} />
      </>
    );
  }

  if (visual.scene === 'ropes') {
    // 两条半圆弯道像绳子一样拉直，上下对比
    const p = interpolate(frame, [at(0) + 15, at(0) + 60], [0, 1], ease);
    const K = 0.85;
    const X0 = 100;
    const rope = (R: number, yLine: number) =>
      Array.from({length: 49})
        .map((_, i) => {
          const u = i / 48;
          const a = pos(R, u * Math.PI * R);
          const bx = X0 + u * Math.PI * R * K;
          return `${a.x + (bx - a.x) * p},${a.y + (yLine - a.y) * p}`;
        })
        .join(' ');
    const yOut = 540;
    const yIn = 650;
    const endIn = X0 + Math.PI * R1 * K;
    const endOut = X0 + Math.PI * R2 * K;
    const extra = fade(at(2), 15);
    const pulse = 0.65 + 0.35 * Math.sin(frame / 5);
    const lines: {text: string; start: number; color?: string}[] = [
      {text: '外道弯道 ＝ π×(r+1.25)', start: at(1)},
      {text: '内道弯道 ＝ π×r', start: at(1) + 25},
      {text: '相差 ＝ π×(r+1.25) − π×r', start: at(2)},
      {text: '       ＝ π×1.25', start: at(2) + 30},
      {text: '＝ 3.14×1.25 ＝ 3.925（米）', start: at(3), color: c.gold},
    ];
    body = (
      <>
        <Track opacity={interpolate(frame, [at(0) + 10, at(0) + 35], [1, 0], clamp)} />
        <polyline points={rope(R1, yIn)} stroke={c.blue} strokeWidth={18} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <polyline points={rope(R2, yOut)} stroke={c.gold} strokeWidth={18} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <g opacity={fade(at(0) + 60)} fontFamily={theme.font} fontWeight={900} fontSize={34} paintOrder="stroke" stroke="#fff" strokeWidth={8}>
          <text x={X0} y={yOut - 30} fill={c.ink}>外道弯道（半圆）</text>
          <text x={X0} y={yIn - 30} fill={c.ink}>内道弯道（半圆）</text>
        </g>
        <g opacity={extra}>
          <line x1={endIn} y1={yOut - 30} x2={endIn} y2={yIn + 30} stroke={c.ink} strokeWidth={4} strokeDasharray="8 8" />
          <line x1={endIn} y1={yOut} x2={endOut} y2={yOut} stroke={c.red} strokeWidth={30} strokeLinecap="round" opacity={pulse} />
          <Pill x={(endIn + endOut) / 2 + 20} y={yIn + 50} text="多出 π×1.25" color={c.red} size={32} />
        </g>
        {/* 黑板 */}
        <g opacity={fade(at(1) - 10)}>
          <rect x={50} y={770} width={980} height={660} rx={26} fill={c.boardFrame} stroke={c.ink} strokeWidth={4} />
          <rect x={74} y={794} width={932} height={612} rx={14} fill={c.board} />
          {lines.map((l, i) => {
            const w = interpolate(frame, [l.start, l.start + 20], [0, 940], clamp);
            const y = 890 + i * 104 + (i === 4 ? 20 : 0);
            return (
              <g key={i}>
                <clipPath id={`rope-line-${i}`}>
                  <rect x={70} y={y - 70} width={w} height={100} />
                </clipPath>
                <g clipPath={`url(#rope-line-${i})`}>
                  {i === 4 ? (
                    <rect x={100} y={y - 62} width={880} height={88} rx={16} fill="none" stroke={c.gold} strokeWidth={5} />
                  ) : null}
                  <text x={120} y={y} fontSize={52} fontWeight={800} fill={l.color ?? c.chalk} fontFamily={theme.font} style={{whiteSpace: 'pre'}}>
                    {l.text}
                  </text>
                </g>
              </g>
            );
          })}
        </g>
      </>
    );
  }

  if (visual.scene === 'mistake') {
    const hand = {fontFamily: c.hand, fontWeight: 700};
    const circleP = interpolate(frame, [at(1), at(1) + 20], [0, 1], clamp);
    const strike = interpolate(frame, [at(2), at(2) + 15], [0, 1], clamp);
    const fix = fade(at(2) + 20);
    const stamp = interpolate(frame, [at(2) + 40, at(2) + 48, at(2) + 54], [0, 1.25, 1], clamp);
    const ringLen = 2 * Math.PI * 64;
    body = (
      <>
        {/* 作业本 */}
        <g
          opacity={fade(0, 15)}
          transform={`translate(0 ${interpolate(frame, [0, 18], [60, 0], ease)}) rotate(-1.5 540 690)`}
        >
          <rect x={86} y={386} width={908} height={620} rx={18} fill="rgba(0,0,0,0.18)" />
          <rect x={80} y={376} width={908} height={620} rx={18} fill={c.paper} stroke={c.ink} strokeWidth={4} />
          {Array.from({length: 5}).map((_, i) => (
            <line key={i} x1={100} y1={580 + i * 100} x2={968} y2={580 + i * 100} stroke={c.paperLine} strokeWidth={3} />
          ))}
          <line x1={170} y1={390} x2={170} y2={990} stroke="#ffa8a8" strokeWidth={3} />
          <text x={196} y={450} fontSize={36} fill="#868e96" {...hand}>作业本 · 第 2 题</text>
          <g fontSize={62} fill={c.pen} {...hand}>
            <text x={196} y={560}>2π</text>
            <text x={290} y={560}>×(r+1.25) −</text>
            <text x={720} y={560}>2π</text>
            <text x={834} y={560}>r</text>
            <text x={196} y={660}>＝ 2π×1.25</text>
            <text x={196} y={760}>＝ 7.85（米）</text>
          </g>
          {/* 圈出 2π */}
          <g fill="none" stroke={c.red} strokeWidth={6} strokeLinecap="round">
            {[234, 758].map((cx) => (
              <ellipse
                key={cx}
                cx={cx}
                cy={540}
                rx={62}
                ry={46}
                strokeDasharray={`${Math.PI * 110} ${Math.PI * 120}`}
                strokeDashoffset={Math.PI * 110 * (1 - circleP)}
              />
            ))}
          </g>
          <text x={790} y={655} fontSize={44} fill={c.red} opacity={fade(at(1) + 15)} {...hand}>一整圈！</text>
          <line x1={186} y1={742} x2={186 + 380 * strike} y2={742} stroke={c.red} strokeWidth={7} strokeLinecap="round" />
          <text x={196} y={870} fontSize={62} fill={c.green} opacity={fix} {...hand}>✓ π×1.25 ＝ 3.925（米）</text>
          <g transform={`translate(800 760) rotate(-10) scale(${stamp})`} opacity={stamp > 0 ? 1 : 0}>
            <rect x={-130} y={-44} width={260} height={80} rx={12} fill="none" stroke={c.red} strokeWidth={6} />
            <text x={0} y={12} textAnchor="middle" fontSize={44} fill={c.red} fontWeight={900} fontFamily={theme.font}>
              多算了一倍
            </text>
          </g>
        </g>
        {/* 一整圈和半圈对比 */}
        <g opacity={fade(at(1) + 10)}>
          <circle cx={230} cy={1180} r={64} fill="none" stroke={c.blue} strokeWidth={14} strokeDasharray={`${ringLen} ${ringLen}`} strokeDashoffset={ringLen * (1 - interpolate(frame, [at(1) + 10, at(1) + 40], [0, 1], clamp))} />
          <g stroke={c.red} strokeWidth={10} strokeLinecap="round">
            <line x1={290} y1={1100} x2={326} y2={1136} />
            <line x1={326} y1={1100} x2={290} y2={1136} />
          </g>
          <Pill x={230} y={1310} text="2πr：一整圈" color={c.blue} size={32} />
          <path d="M 530 1116 A 64 64 0 0 0 530 1244" fill="none" stroke={c.gold} strokeWidth={14} strokeLinecap="round" />
          <path d="M 530 1116 A 64 64 0 0 1 530 1244" fill="none" stroke="#fff" strokeWidth={6} strokeDasharray="10 10" />
          <path d="M 590 1124 l 14 16 l 26 -34" stroke={c.green} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <Pill x={530} y={1310} text="πr：半圈" color={c.gold} textColor={c.ink} size={32} />
        </g>
        <Owl x={880} y={1420} frame={frame} scale={0.9} talking={frame >= at(1)} />
        <Bubble x={800} y={1200} text="只跑了半圈哦！" frame={frame} start={at(1) + 10} until={at(2) + 20} size={34} tail="right" />
        <Bubble x={800} y={1200} text="正确答案：3.925 米" frame={frame} start={at(2) + 25} size={34} tail="right" color={c.green} />
      </>
    );
  }

  if (visual.scene === 'fair') {
    const walkStart = at(0) + 10;
    const walkEnd = walkStart + 45;
    const sB0 = interpolate(frame, [walkStart, walkEnd], [0, STAGGER], ease);
    const runStart = at(1) + 8;
    const runEnd = Math.max(runStart + 80, at(2) - 2);
    const d = interpolate(frame, [runStart, runEnd], [0, total(R1)], clamp);
    const running = frame > runStart && frame < runEnd;
    const done = frame >= runEnd;
    const thA = -Math.PI / 2;
    const thB = -Math.PI / 2 - STAGGER / R2;
    const RA = R_OUT + 26;
    const markP = fade(walkEnd, 15);
    body = (
      <>
        <Track staggerOpacity={markP} />
        {/* 外道往前站的距离 */}
        <g opacity={markP}>
          <path
            d={`M ${CX + RA * Math.cos(thA)} ${CY + RA * Math.sin(thA)} A ${RA} ${RA} 0 0 0 ${CX + RA * Math.cos(thB)} ${CY + RA * Math.sin(thB)}`}
            stroke={c.gold}
            strokeWidth={9}
            fill="none"
            strokeLinecap="round"
          />
          {/* 放在弧线左上方，避开“起点”标签 */}
          <Pill x={130} y={466} text="3.925 米" color={c.gold} textColor={c.ink} size={36} />
        </g>
        <Owl x={OWL.x} y={OWL.y} frame={frame} scale={0.9} talking={frame >= walkEnd && frame < runStart + 30 || done} />
        <Runners
          frame={frame}
          sRabbit={d}
          sBear={sB0 + d}
          runningRabbit={running}
          runningBear={running || (frame > walkStart && frame < walkEnd)}
          moodRabbit={done ? 'happy' : 'normal'}
          moodBear={done ? 'happy' : 'normal'}
          jump={34}
        />
        <Bubble x={OWL.x - 20} y={OWL.y - 200} text="嘟——！" frame={frame} start={walkEnd} until={runStart + 40} />
        <Bubble x={OWL.x - 20} y={OWL.y - 200} text="公平啦！" frame={frame} start={runEnd + 5} />
        <Pill x={540} y={ROW1} text="外道往前站 3.925 米" color={c.blue} opacity={fade(walkEnd + 10)} />
        <Pill x={540} y={ROW2} text="同时到达！" color={c.gold} textColor={c.ink} size={46} opacity={fade(runEnd)} />
        <Confetti frame={frame} start={runEnd} />
      </>
    );
  }

  return (
    <AbsoluteFill>
      <svg width="100%" height="100%" viewBox="0 0 1080 1920">
        {body}
      </svg>
    </AbsoluteFill>
  );
};
