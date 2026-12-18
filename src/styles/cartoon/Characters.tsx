import React from 'react';
import {interpolate} from 'remotion';
import {theme} from '../../core/theme';

const c = theme.cartoon;
const INK = c.ink;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export type Mood = 'normal' | 'happy' | 'sad';

export type CharacterProps = {
  /** 脚底中心位置 */
  x: number;
  y: number;
  frame: number;
  scale?: number;
  /** 默认面朝右，flip 后面朝左 */
  flip?: boolean;
  running?: boolean;
  mood?: Mood;
  /** 向上跳起的高度（像素） */
  jump?: number;
  /** 胸前号码布 */
  bib?: string;
};

/** 每隔约 3 秒眨一次眼 */
const blinking = (frame: number, seed: number) => (frame + seed) % 100 < 4;

/** 文字大致宽度（以字号为单位）：汉字算 1，半角字符算 0.58 */
export const textUnits = (text: string) =>
  [...text].reduce((n, ch) => n + (/[\x00-\xff]/.test(ch) ? 0.58 : 1), 0);

const Shadow: React.FC<{rx: number}> = ({rx}) => (
  <ellipse cx={0} cy={0} rx={rx} ry={rx * 0.24} fill="rgba(0,0,0,0.2)" />
);

const Eye: React.FC<{x: number; y: number; blink: boolean; r?: number}> = ({x, y, blink, r = 5}) =>
  blink ? (
    <path d={`M ${x - r} ${y} Q ${x} ${y + 3} ${x + r} ${y}`} stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" />
  ) : (
    <g>
      <ellipse cx={x} cy={y} rx={r} ry={r * 1.3} fill={INK} />
      <circle cx={x + r * 0.35} cy={y - r * 0.5} r={r * 0.4} fill="#fff" />
    </g>
  );

/** 嘴巴和眉毛：开心、普通、难过 */
const Mouth: React.FC<{x: number; y: number; mood: Mood; w?: number}> = ({x, y, mood, w = 8}) => {
  if (mood === 'happy') {
    return <path d={`M ${x - w} ${y} Q ${x} ${y + w * 1.4} ${x + w} ${y} Z`} fill="#c92a2a" stroke={INK} strokeWidth={2.5} />;
  }
  if (mood === 'sad') {
    return <path d={`M ${x - w} ${y + 5} Q ${x} ${y - 4} ${x + w} ${y + 5}`} stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" />;
  }
  return <path d={`M ${x - w * 0.7} ${y} Q ${x} ${y + 5} ${x + w * 0.7} ${y}`} stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" />;
};

const SadBrows: React.FC<{x1: number; x2: number; y: number}> = ({x1, x2, y}) => (
  <g stroke={INK} strokeWidth={3} strokeLinecap="round">
    <line x1={x1 - 7} y1={y} x2={x1 + 5} y2={y - 6} />
    <line x1={x2 - 5} y1={y - 6} x2={x2 + 7} y2={y} />
  </g>
);

/** 往下滴的眼泪 */
const Tear: React.FC<{x: number; y: number; frame: number}> = ({x, y, frame}) => {
  const t = (frame % 36) / 36;
  return (
    <path
      d={`M ${x} ${y + t * 34} q -6 10 0 14 q 6 -4 0 -14`}
      fill="#74c0fc"
      stroke="#1971c2"
      strokeWidth={1.5}
      opacity={1 - t}
    />
  );
};

const Bib: React.FC<{n: string; y: number; color: string; flip: boolean}> = ({n, y, color, flip}) => (
  <g>
    <rect x={-16} y={y - 15} width={32} height={30} rx={6} fill="#fff" stroke={color} strokeWidth={3} />
    {/* 角色翻转时号码不能镜像 */}
    <text x={0} y={y + 9} transform={flip ? 'scale(-1 1)' : undefined} textAnchor="middle" fontSize={22} fontWeight={900} fill={color} fontFamily={theme.font}>
      {n}
    </text>
  </g>
);

/** 跑步时腿和手的摆动、身体起伏 */
const motion = (frame: number, running: boolean, seed: number) => ({
  swing: running ? Math.sin(frame * 0.9 + seed) * 32 : 0,
  bob: running ? -Math.abs(Math.sin(frame * 0.9 + seed)) * 10 : Math.sin(frame / 12 + seed) * 1.5,
});

const stroke = {stroke: INK, strokeWidth: 3} as const;

export const Rabbit: React.FC<CharacterProps> = ({
  x,
  y,
  frame,
  scale = 1,
  flip = false,
  running = false,
  mood = 'normal',
  jump = 0,
  bib,
}) => {
  const {swing, bob} = motion(frame, running, 0);
  const blink = blinking(frame, 0);
  const arm = running ? -swing * 0.8 : mood === 'happy' ? -130 + Math.sin(frame / 4) * 12 : 0;
  const ear = Math.sin(frame / 9) * 4 + (running ? -8 : 0);
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`}>
      <Shadow rx={42} />
      <g transform={`translate(0 ${bob - jump})`}>
        <g transform={`rotate(${-swing} -12 -36)`}>
          <ellipse cx={-12} cy={-16} rx={12} ry={19} fill={c.rabbit} {...stroke} />
        </g>
        <circle cx={-33} cy={-52} r={13} fill={c.rabbit} {...stroke} />
        <ellipse cx={0} cy={-58} rx={33} ry={36} fill={c.rabbit} {...stroke} />
        {bib ? <Bib n={bib} y={-58} color={c.blue} flip={flip} /> : null}
        <g transform={`rotate(${swing} 12 -36)`}>
          <ellipse cx={12} cy={-16} rx={12} ry={19} fill={c.rabbit} {...stroke} />
        </g>
        <g transform={`rotate(${arm} 22 -74)`}>
          <ellipse cx={27} cy={-58} rx={9} ry={18} fill={c.rabbit} {...stroke} />
        </g>
        {/* 耳朵 */}
        <g transform={`rotate(${-12 + ear} -6 -140)`}>
          <ellipse cx={-6} cy={-174} rx={12} ry={34} fill={c.rabbit} {...stroke} />
          <ellipse cx={-6} cy={-172} rx={6} ry={24} fill={c.pink} />
        </g>
        <g transform={`rotate(${14 + ear} 18 -140)`}>
          <ellipse cx={18} cy={-174} rx={12} ry={34} fill={c.rabbit} {...stroke} />
          <ellipse cx={18} cy={-172} rx={6} ry={24} fill={c.pink} />
        </g>
        <circle cx={6} cy={-116} r={32} fill={c.rabbit} {...stroke} />
        <circle cx={-12} cy={-104} r={7} fill={c.pink} opacity={0.7} />
        <circle cx={30} cy={-104} r={7} fill={c.pink} opacity={0.7} />
        <Eye x={-2} y={-120} blink={blink} />
        <Eye x={20} y={-120} blink={blink} />
        {mood === 'sad' ? <SadBrows x1={-2} x2={20} y={-132} /> : null}
        <ellipse cx={10} cy={-108} rx={5} ry={3.5} fill={c.pink} stroke={INK} strokeWidth={1.5} />
        <Mouth x={10} y={-100} mood={mood} w={7} />
        {mood === 'sad' ? <Tear x={-4} y={-112} frame={frame} /> : null}
      </g>
    </g>
  );
};

export const Bear: React.FC<CharacterProps> = ({
  x,
  y,
  frame,
  scale = 1,
  flip = false,
  running = false,
  mood = 'normal',
  jump = 0,
  bib,
}) => {
  const {swing, bob} = motion(frame, running, 1.3);
  const blink = blinking(frame, 47);
  const arm = running ? -swing * 0.8 : mood === 'happy' ? -130 + Math.sin(frame / 4 + 1) * 12 : 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`}>
      <Shadow rx={46} />
      <g transform={`translate(0 ${bob - jump})`}>
        <g transform={`rotate(${-swing} -14 -36)`}>
          <ellipse cx={-14} cy={-16} rx={14} ry={19} fill={c.bear} {...stroke} />
        </g>
        <ellipse cx={0} cy={-60} rx={38} ry={40} fill={c.bear} {...stroke} />
        <ellipse cx={4} cy={-52} rx={24} ry={26} fill={c.bearLight} />
        {bib ? <Bib n={bib} y={-58} color={c.red} flip={flip} /> : null}
        <g transform={`rotate(${swing} 14 -36)`}>
          <ellipse cx={14} cy={-16} rx={14} ry={19} fill={c.bear} {...stroke} />
        </g>
        <g transform={`rotate(${arm} 26 -78)`}>
          <ellipse cx={32} cy={-60} rx={11} ry={20} fill={c.bear} {...stroke} />
        </g>
        {/* 耳朵 */}
        <circle cx={-20} cy={-144} r={14} fill={c.bear} {...stroke} />
        <circle cx={-20} cy={-144} r={7} fill={c.bearLight} />
        <circle cx={28} cy={-144} r={14} fill={c.bear} {...stroke} />
        <circle cx={28} cy={-144} r={7} fill={c.bearLight} />
        <circle cx={4} cy={-116} r={35} fill={c.bear} {...stroke} />
        <ellipse cx={12} cy={-102} rx={17} ry={13} fill={c.bearLight} stroke={INK} strokeWidth={2} />
        <Eye x={-6} y={-124} blink={blink} />
        <Eye x={20} y={-124} blink={blink} />
        {mood === 'sad' ? <SadBrows x1={-6} x2={20} y={-137} /> : null}
        <ellipse cx={14} cy={-108} rx={6} ry={4.5} fill={INK} />
        <Mouth x={14} y={-98} mood={mood} w={7} />
        <circle cx={-16} cy={-106} r={6} fill={c.pink} opacity={0.55} />
        {mood === 'sad' ? <Tear x={-8} y={-116} frame={frame} /> : null}
      </g>
    </g>
  );
};

/** 猫头鹰老师：戴眼镜和学士帽，talking 时扇翅膀、张嘴 */
export const Owl: React.FC<{x: number; y: number; frame: number; scale?: number; talking?: boolean}> = ({
  x,
  y,
  frame,
  scale = 1,
  talking = false,
}) => {
  const flap = talking ? Math.sin(frame * 0.45) * 14 : Math.sin(frame / 15) * 3;
  const blink = blinking(frame, 23);
  const beakOpen = talking ? Math.max(0, Math.sin(frame * 0.6)) * 6 : 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <Shadow rx={50} />
      <ellipse cx={-14} cy={-4} rx={10} ry={6} fill={c.beak} stroke={INK} strokeWidth={2} />
      <ellipse cx={14} cy={-4} rx={10} ry={6} fill={c.beak} stroke={INK} strokeWidth={2} />
      <g transform={`rotate(${flap} -40 -100)`}>
        <ellipse cx={-48} cy={-70} rx={16} ry={38} fill={c.owl} {...stroke} />
      </g>
      <g transform={`rotate(${-flap} 40 -100)`}>
        <ellipse cx={48} cy={-70} rx={16} ry={38} fill={c.owl} {...stroke} />
      </g>
      <ellipse cx={0} cy={-72} rx={50} ry={64} fill={c.owl} {...stroke} />
      <ellipse cx={0} cy={-56} rx={32} ry={42} fill={c.owlBelly} />
      {[-12, 0, 12].map((dx) => (
        <path key={dx} d={`M ${dx - 6} -50 q 6 6 12 0`} stroke={c.owl} strokeWidth={2.5} fill="none" />
      ))}
      {/* 耳羽 */}
      <path d="M -40 -122 L -30 -150 L -18 -126 Z" fill={c.owl} {...stroke} />
      <path d="M 40 -122 L 30 -150 L 18 -126 Z" fill={c.owl} {...stroke} />
      <circle cx={-20} cy={-102} r={20} fill="#fff" {...stroke} />
      <circle cx={20} cy={-102} r={20} fill="#fff" {...stroke} />
      <Eye x={-18} y={-102} blink={blink} r={7} />
      <Eye x={22} y={-102} blink={blink} r={7} />
      {/* 眼镜 */}
      <circle cx={-20} cy={-102} r={24} fill="none" stroke={INK} strokeWidth={4} />
      <circle cx={20} cy={-102} r={24} fill="none" stroke={INK} strokeWidth={4} />
      <path d={`M -8 -84 L 8 -84 L 0 ${-70 - beakOpen * 0.3} Z`} fill={c.beak} stroke={INK} strokeWidth={2} />
      {beakOpen > 0.5 ? <path d={`M -6 -80 L 6 -80 L 0 ${-74 + beakOpen} Z`} fill="#e8590c" /> : null}
      {/* 学士帽 */}
      <rect x={-26} y={-150} width={52} height={18} fill={INK} />
      <path d="M -56 -150 L 0 -168 L 56 -150 L 0 -132 Z" fill={INK} />
      <path d="M 0 -150 L 44 -142 L 44 -118" stroke={c.gold} strokeWidth={4} fill="none" />
      <circle cx={44} cy={-114} r={6} fill={c.gold} />
    </g>
  );
};

/** 白色对话气泡，start 帧弹出；until 帧之后消失 */
export const Bubble: React.FC<{
  x: number;
  y: number;
  text: string;
  frame: number;
  start: number;
  until?: number;
  size?: number;
  /** 尾巴在左下、正下或右下 */
  tail?: 'left' | 'center' | 'right';
  color?: string;
}> = ({x, y, text, frame, start, until, size = 38, tail = 'center', color = INK}) => {
  if (frame < start || (until !== undefined && frame >= until)) return null;
  const pop = interpolate(frame, [start, start + 6, start + 12], [0.4, 1.12, 1], clamp);
  const opacity = interpolate(frame, [start, start + 5], [0, 1], clamp);
  const w = textUnits(text) * size + 56;
  const h = size + 40;
  const tx = tail === 'left' ? -w / 2 + 44 : tail === 'right' ? w / 2 - 44 : 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${pop})`} opacity={opacity}>
      <path d={`M ${tx - 16} ${h / 2 - 3} L ${tx + (tail === 'left' ? -8 : tail === 'right' ? 8 : 0)} ${h / 2 + 28} L ${tx + 16} ${h / 2 - 3} Z`} fill="#fff" {...stroke} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill="#fff" {...stroke} />
      <rect x={tx - 13} y={h / 2 - 6} width={26} height={6} fill="#fff" />
      <text x={0} y={size * 0.36} textAnchor="middle" fontSize={size} fontWeight={800} fill={color} fontFamily={theme.font}>
        {text}
      </text>
    </g>
  );
};

/** 圆角标签牌 */
export const Pill: React.FC<{
  x: number;
  y: number;
  text: string;
  color: string;
  opacity?: number;
  size?: number;
  textColor?: string;
  anchor?: 'middle' | 'start';
}> = ({x, y, text, color, opacity = 1, size = 38, textColor = '#fff', anchor = 'middle'}) => {
  const w = textUnits(text) * size + 52;
  const h = size + 30;
  const left = anchor === 'middle' ? x - w / 2 : x;
  return (
    <g opacity={opacity}>
      <rect x={left} y={y - h / 2 + 5} width={w} height={h} rx={h / 2} fill="rgba(0,0,0,0.18)" />
      <rect x={left} y={y - h / 2} width={w} height={h} rx={h / 2} fill={color} stroke={INK} strokeWidth={3} />
      <text x={left + w / 2} y={y + size * 0.36} textAnchor="middle" fontSize={size} fontWeight={800} fill={textColor} fontFamily={theme.font}>
        {text}
      </text>
    </g>
  );
};

const seeded = (i: number) => {
  const v = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};

/** 从顶部飘落的彩带 */
export const Confetti: React.FC<{frame: number; start: number; width?: number}> = ({frame, start, width = 1080}) => {
  if (frame < start) return null;
  const colors = [c.gold, c.red, c.blue, c.green, c.pink, '#9775fa'];
  return (
    <g>
      {Array.from({length: 70}).map((_, i) => {
        const t = frame - start - seeded(i) * 20;
        if (t < 0) return null;
        const x = seeded(i + 100) * width + Math.sin(t / 8 + i) * 24;
        const y = -40 + t * (9 + seeded(i + 200) * 7);
        return (
          <rect
            key={i}
            x={x}
            y={y}
            width={18}
            height={10}
            rx={3}
            fill={colors[i % colors.length]}
            transform={`rotate(${t * 9 + i * 40} ${x + 9} ${y + 5})`}
          />
        );
      })}
    </g>
  );
};
