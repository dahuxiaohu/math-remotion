import React from 'react';
import {interpolate, random, useCurrentFrame} from 'remotion';
import {type Cue, cueFrame} from '../../core/timing';
import {theme} from '../../core/theme';
import type {LanScreen, LanVisual} from '../../core/types';

const W = 900;
const H = 760;
const LX = 220; // 左边电脑中心
const RX = 680; // 右边电脑中心
const SCREEN_TOP = 310;
const SW = 300;
const SH = 200;
const ROUTER = {x: 450, y: 130};

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const Label: React.FC<{
  x: number;
  y: number;
  text: string;
  size: number;
  fill: string;
  weight?: number;
  opacity?: number;
}> = ({x, y, text, size, fill, weight = 700, opacity = 1}) => (
  <text
    x={x}
    y={y}
    fontSize={size}
    fill={fill}
    textAnchor="middle"
    fontFamily={theme.font}
    fontWeight={weight}
    opacity={opacity}
  >
    {text}
  </text>
);

/** 圆角标签牌 */
const Tag: React.FC<{x: number; y: number; text: string; color: string; opacity: number; scale?: number}> = ({
  x,
  y,
  text,
  color,
  opacity,
  scale = 1,
}) => {
  // 中文字按整字宽、数字字母按半宽估算
  const textW = [...text].reduce((n, ch) => n + (/[\u0000-\u00ff]/.test(ch) ? 16 : 29), 0);
  const w = Math.max(150, textW + 50);
  return (
    <g opacity={opacity} transform={`translate(${x} ${y}) scale(${scale})`}>
      <rect x={-w / 2} y={-26} width={w} height={52} rx={14} fill={color} opacity={0.18} />
      <rect x={-w / 2} y={-26} width={w} height={52} rx={14} fill="none" stroke={color} strokeWidth={3} />
      <Label x={0} y={10} text={text} size={28} fill={color} weight={800} />
    </g>
  );
};

/** 屏幕内容，坐标以屏幕左上角为原点 */
const ScreenContent: React.FC<{kind: LanScreen; frame: number}> = ({kind, frame}) => {
  if (kind === 'dark') {
    const bob = Math.sin(frame / 8) * 6;
    return (
      <g>
        <rect width={SW} height={SH} rx={10} fill="#020617" />
        <Label x={SW / 2} y={SH / 2 + 30 + bob} text="?" size={110} fill={theme.muted} weight={900} />
      </g>
    );
  }
  if (kind === 'rooms') {
    const rooms = [
      {name: '音乐', port: '', hi: false},
      {name: '浏览器', port: '', hi: false},
      {name: '游戏', port: '3000', hi: true},
    ];
    const pulse = 0.7 + 0.3 * Math.sin(frame / 6);
    return (
      <g>
        <rect width={SW} height={SH} rx={10} fill="#0b1324" />
        {rooms.map((r, i) => {
          const x = 14 + i * 94;
          const color = r.hi ? theme.highlight : theme.muted;
          return (
            <g key={r.name}>
              <rect
                x={x}
                y={30}
                width={84}
                height={140}
                rx={10}
                fill={r.hi ? 'rgba(251,191,36,0.18)' : 'rgba(148,163,184,0.12)'}
                stroke={color}
                strokeWidth={r.hi ? 4 : 2}
                opacity={r.hi ? pulse : 1}
              />
              <Label x={x + 42} y={r.port ? 90 : 108} text={r.name} size={22} fill={color} />
              {r.port ? <Label x={x + 42} y={130} text={r.port} size={26} fill={color} weight={900} /> : null}
            </g>
          );
        })}
      </g>
    );
  }
  // game / join：简单的小游戏画面
  const px = 40 + ((frame * 3) % 200);
  const jump = Math.abs(Math.sin(frame / 7)) * 30;
  return (
    <g>
      <rect width={SW} height={SH} rx={10} fill="#1e3a8a" />
      <rect x={0} y={SH - 40} width={SW} height={40} fill="#16a34a" />
      <rect x={px} y={SH - 80 - jump} width={34} height={40} rx={6} fill={theme.highlight} />
      {kind === 'join' ? (
        <rect x={SW - 60 - ((frame * 2) % 160)} y={SH - 80} width={34} height={40} rx={6} fill={theme.accent2} />
      ) : null}
      <Label x={250} y={50} text="★" size={40} fill="#fde68a" />
      {kind === 'join' ? (
        <g>
          <rect x={60} y={14} width={150} height={42} rx={10} fill="rgba(0,0,0,0.45)" />
          <Label x={135} y={44} text="房间 · 2人" size={24} fill={theme.text} />
        </g>
      ) : null}
    </g>
  );
};

const Laptop: React.FC<{cx: number; screen: LanScreen; name: string; frame: number}> = ({
  cx,
  screen,
  name,
  frame,
}) => {
  const x = cx - SW / 2;
  return (
    <g>
      <rect x={x - 14} y={SCREEN_TOP - 14} width={SW + 28} height={SH + 28} rx={18} fill="#334155" />
      <g transform={`translate(${x} ${SCREEN_TOP})`}>
        <ScreenContent kind={screen} frame={frame} />
      </g>
      <path
        d={`M ${x - 40} ${SCREEN_TOP + SH + 22} L ${x + SW + 40} ${SCREEN_TOP + SH + 22} L ${x + SW + 10} ${SCREEN_TOP + SH + 50} L ${x - 10} ${SCREEN_TOP + SH + 50} Z`}
        fill="#475569"
      />
      <Label x={cx} y={SCREEN_TOP + SH + 95} text={name} size={32} fill={theme.text} weight={800} />
    </g>
  );
};

/** 沿折线移动：t 从 0 到 1 */
const along = (pts: {x: number; y: number}[], t: number) => {
  const seg = t * (pts.length - 1);
  const i = Math.min(pts.length - 2, Math.floor(seg));
  const f = seg - i;
  return {x: pts[i].x + (pts[i + 1].x - pts[i].x) * f, y: pts[i].y + (pts[i + 1].y - pts[i].y) * f};
};

/** 局域网示意图：两台笔记本、路由器、IP 门牌、服务器/客户端身份、消息动画 */
export const LanDiagram: React.FC<{visual: LanVisual; cues: Cue[]}> = ({visual: v, cues}) => {
  const frame = useCurrentFrame();
  const at = (i: number | undefined, fallback = 15) => cueFrame(cues, i, fallback);
  const fade = (start: number) => interpolate(frame, [start, start + 14], [0, 1], clamp);
  const pop = (start: number) => interpolate(frame, [start, start + 10, start + 18], [0.6, 1.1, 1], clamp);

  const leftScreen =
    v.leftScreenAfter && frame >= at(v.leftScreenAt, 0) ? v.leftScreenAfter : v.leftScreen;
  const rightScreen =
    v.rightScreenAfter && frame >= at(v.rightScreenAt, 0) ? v.rightScreenAfter : v.rightScreen;

  const routerStart = at(v.routerAt, 10);
  const lineP = interpolate(frame, [routerStart + 10, routerStart + 35], [0, 1], clamp);
  const circleStart = at(v.lanCircleAt, 20);
  const ipStart = at(v.ipAt, 15);
  const roleStart = at(v.roleAt, 15);

  // 发消息：右 → 路由器 → 左（"我要玩！"），再原路返回（"给你游戏！"）
  const packetStart = v.packetAt === undefined ? null : at(v.packetAt);
  const right = {x: RX, y: SCREEN_TOP - 14};
  const left = {x: LX, y: SCREEN_TOP - 14};
  let packet: React.ReactNode = null;
  if (packetStart !== null && frame >= packetStart) {
    const cycle = 90;
    const t = ((frame - packetStart) % cycle) / cycle;
    const going = t < 0.5;
    // 经过路由器时走连线起点（名字下方），不穿过"Wi-Fi 路由器"文字
    const hub = (x: number) => ({x: ROUTER.x + (x - ROUTER.x) * 0.25, y: ROUTER.y + 100});
    const p = going
      ? along([right, hub(RX), hub(LX), left], t * 2)
      : along([left, hub(LX), hub(RX), right], (t - 0.5) * 2);
    const color = going ? theme.accent2 : theme.highlight;
    // 经过路由器附近时隐藏气泡，避免压住"Wi-Fi 路由器"文字
    const dist = Math.hypot(p.x - ROUTER.x, p.y - ROUTER.y);
    const bubbleOpacity = interpolate(dist, [150, 210], [0, 1], clamp);
    // 气泡往外侧偏，离开路由器名字
    const bx = p.x + Math.sign(p.x - ROUTER.x) * 60;
    packet = (
      <g>
        <circle cx={p.x} cy={p.y} r={16} fill={color} />
        <g opacity={bubbleOpacity}>
          <rect x={bx - 80} y={p.y - 66} width={160} height={40} rx={10} fill="rgba(0,0,0,0.6)" />
          <Label x={bx} y={p.y - 37} text={going ? '我要玩！' : '给你游戏！'} size={24} fill={color} />
        </g>
      </g>
    );
  }

  const confettiStart = v.confettiAt === undefined ? null : at(v.confettiAt);
  const confetti =
    confettiStart !== null && frame >= confettiStart
      ? Array.from({length: 46}).map((_, i) => {
          const t = frame - confettiStart;
          const x = random(`cx${i}`) * W;
          const speed = 4 + random(`cs${i}`) * 5;
          const y = -30 + ((t * speed + random(`cy${i}`) * H) % (H + 60));
          const colors = [theme.accent, theme.accent2, theme.highlight, theme.success, theme.danger];
          return (
            <rect
              key={i}
              x={x + Math.sin((t + i * 7) / 9) * 20}
              y={y}
              width={14}
              height={22}
              rx={3}
              fill={colors[i % colors.length]}
              transform={`rotate(${(t * 6 + i * 40) % 360} ${x} ${y})`}
              opacity={interpolate(t, [0, 10], [0, 1], clamp)}
            />
          );
        })
      : null;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{overflow: 'visible'}}>
      {v.lanCircle ? (
        <g opacity={fade(circleStart)}>
          <rect
            x={20}
            y={40}
            width={W - 40}
            height={SCREEN_TOP + SH + 70}
            rx={60}
            fill="rgba(56,189,248,0.06)"
            stroke={theme.accent}
            strokeWidth={3}
            strokeDasharray="14 10"
          />
          <Label x={120} y={92} text="局域网" size={32} fill={theme.accent} weight={800} />
        </g>
      ) : null}

      {v.router ? (
        <g opacity={fade(routerStart)}>
          {[LX, RX].map((x) => (
            <line
              key={x}
              // 连线从路由器名字下方出发，不压住文字
              x1={ROUTER.x + (x - ROUTER.x) * 0.25}
              y1={ROUTER.y + 100}
              x2={ROUTER.x + (x - ROUTER.x) * (0.25 + 0.75 * lineP)}
              y2={ROUTER.y + 100 + (SCREEN_TOP - 14 - ROUTER.y - 100) * lineP}
              stroke={theme.accent}
              strokeWidth={6}
              strokeDasharray="4 12"
              strokeLinecap="round"
            />
          ))}
          <rect x={ROUTER.x - 80} y={ROUTER.y - 10} width={160} height={56} rx={14} fill="#334155" />
          {[0, 1, 2].map((i) => (
            <circle key={i} cx={ROUTER.x - 40 + i * 40} cy={ROUTER.y + 18} r={7} fill={theme.success} />
          ))}
          {/* Wi-Fi 信号 */}
          {[0, 1, 2].map((i) => (
            <path
              key={i}
              d={`M ${ROUTER.x - 22 - i * 16} ${ROUTER.y - 22 - i * 12} Q ${ROUTER.x} ${ROUTER.y - 44 - i * 20} ${ROUTER.x + 22 + i * 16} ${ROUTER.y - 22 - i * 12}`}
              fill="none"
              stroke={theme.accent}
              strokeWidth={5}
              strokeLinecap="round"
              opacity={0.4 + 0.6 * Math.max(0, Math.sin(frame / 6 - i))}
            />
          ))}
          <Label x={ROUTER.x} y={ROUTER.y + 84} text="Wi-Fi 路由器" size={26} fill={theme.muted} />
        </g>
      ) : null}

      <Laptop cx={LX} screen={leftScreen} name={v.leftName} frame={frame} />
      <Laptop cx={RX} screen={rightScreen} name={v.rightName} frame={frame} />

      {v.leftIp ? (
        <Tag x={LX} y={SCREEN_TOP + SH + 150} text={v.leftIp} color={theme.highlight} opacity={fade(ipStart)} scale={pop(ipStart)} />
      ) : null}
      {v.rightIp ? (
        <Tag x={RX} y={SCREEN_TOP + SH + 150} text={v.rightIp} color={theme.muted} opacity={fade(ipStart)} scale={pop(ipStart)} />
      ) : null}
      {v.leftRole ? (
        <Tag x={LX} y={SCREEN_TOP + SH + 150} text={v.leftRole} color={theme.success} opacity={fade(roleStart)} scale={pop(roleStart)} />
      ) : null}
      {v.rightRole ? (
        <Tag
          x={RX}
          y={SCREEN_TOP + SH + 150}
          text={v.rightRole}
          color={theme.accent2}
          opacity={fade(at(v.roleAt === undefined ? undefined : v.roleAt + 1, 25))}
          scale={pop(at(v.roleAt === undefined ? undefined : v.roleAt + 1, 25))}
        />
      ) : null}

      {packet}
      {confetti}
    </svg>
  );
};
