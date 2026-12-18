import React, {useMemo} from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {theme} from '../../core/theme';
import {cueFrame, type Cue} from '../../core/timing';
import type {Race3DVisual, TutorialData} from '../../core/types';
import {Bubble, Confetti, Pill} from '../../styles/cartoon/Characters';
import {Giraffe, Hippo, Pig, type Mood} from '../../styles/three/Characters3D';
import {CameraRig, GlowStrip, Stadium, palette} from '../../styles/three/World';
import {CX, CZ, R1, R2, R_IN, R_OUT, STAGGER, STRAIGHT, X_FIN, camAt, heading, pos3, project, total, type CamState} from '../../styles/three/track';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const c = theme.cartoon;

/** 长颈鹿裁判站在内场，面向镜头 */
const REF: [number, number, number] = [2.2, 0, -0.6];
/** 画面下方两行标签（像素） */
const ROW1 = 1290;
const ROW2 = 1380;

/** 3D 画布 + 上层 2D 文字 */
const Frame3D: React.FC<{cam: CamState; children: React.ReactNode; overlay?: React.ReactNode}> = ({cam, children, overlay}) => {
  const {width, height} = useVideoConfig();
  return (
    <AbsoluteFill>
      <ThreeCanvas width={width} height={height} shadows gl={{antialias: true, preserveDrawingBuffer: true}} dpr={1}>
        <CameraRig cam={cam} />
        {children}
      </ThreeCanvas>
      <AbsoluteFill>
        <svg width="100%" height="100%" viewBox={`0 0 ${width} ${height}`}>
          {overlay}
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** 两个运动员在跑道上的位置和朝向 */
const Runner: React.FC<{who: 'pig' | 'hippo'; frame: number; s: number; running?: boolean; mood?: Mood; jump?: number}> = ({
  who,
  frame,
  s,
  running,
  mood,
  jump,
}) => {
  const p = pos3(who === 'pig' ? R1 : R2, s);
  const props = {frame, position: [p.x, 0, p.z] as [number, number, number], rotationY: heading(p), running, mood, jump};
  return who === 'pig' ? <Pig {...props} scale={1} /> : <Hippo {...props} scale={0.95} />;
};

// ---------- 片头 ----------

const signTexture = (tag: string, lines: string[]) => {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 640;
  const ctx = canvas.getContext('2d')!;
  const g = ctx.createLinearGradient(0, 0, 0, 640);
  g.addColorStop(0, '#f2c287');
  g.addColorStop(1, '#d99a5b');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1024, 640);
  // 木纹
  ctx.strokeStyle = 'rgba(120,70,30,0.18)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 14; i++) {
    ctx.beginPath();
    const y = 30 + i * 45;
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(300, y + 14, 700, y - 14, 1024, y + 6);
    ctx.stroke();
  }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#7a4a1f';
  ctx.font = '800 50px "Microsoft YaHei", sans-serif';
  ctx.fillText(tag, 512, 110);
  ctx.font = '900 128px "Microsoft YaHei", sans-serif';
  ctx.lineJoin = 'round';
  lines.forEach((line, i) => {
    const y = 285 + i * 165;
    ctx.lineWidth = 26;
    ctx.strokeStyle = '#7a4a1f';
    ctx.strokeText(line, 512, y);
    ctx.fillStyle = '#fffaf0';
    ctx.fillText(line, 512, y);
  });
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};

/** 片头：镜头从高空俯冲进运动场，木牌落下，角色跳出来 */
export const Title3DScene: React.FC<{tutorial: TutorialData}> = ({tutorial}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const texture = useMemo(() => signTexture(tutorial.tag ?? '教程', tutorial.title.split('\n')), [tutorial.tag, tutorial.title]);
  const drop = spring({frame: frame - 18, fps, config: {damping: 10, mass: 0.9}});
  const popP = spring({frame: frame - 34, fps, config: {damping: 9}});
  const popH = spring({frame: frame - 40, fps, config: {damping: 9}});
  const popG = spring({frame: frame - 48, fps, config: {damping: 12}});
  const SIGN: [number, number, number] = [1.5, 0, 6.5];
  const cam = camAt(frame, [
    {f: 0, cam: {pos: [10, 26, 34], target: [0, 0, 0], fov: 50}},
    {f: 40, cam: {pos: [3, 4.4, 23], target: [1.5, 3.2, 6.5], fov: 50}},
    {f: 120, cam: {pos: [1.5, 3.8, 22], target: [1.5, 3.3, 6.5], fov: 50}},
  ]);
  return (
    <Frame3D cam={cam}>
      <Stadium frame={frame} cheer={1}>
        <group position={[SIGN[0], (1 - drop) * 12, SIGN[2]]}>
          {[-2.1, 2.1].map((x) => (
            <mesh key={x} position={[x, 1.6, -0.05]} castShadow>
              <boxGeometry args={[0.28, 3.2, 0.28]} />
              <meshStandardMaterial color="#8a5a2b" roughness={0.8} />
            </mesh>
          ))}
          <mesh position={[0, 4.1, 0]} castShadow>
            <boxGeometry args={[5.4, 3.5, 0.3]} />
            <meshPhysicalMaterial color="#a86b32" roughness={0.6} clearcoat={0.3} />
          </mesh>
          <mesh position={[0, 4.1, 0.16]}>
            <planeGeometry args={[5, 3.1]} />
            <meshStandardMaterial map={texture} roughness={0.7} />
          </mesh>
        </group>
        <group position={[SIGN[0] - 1.5, 0, SIGN[2] + 2]} scale={Math.max(0.001, popP)}>
          <Pig frame={frame} mood="happy" jump={0.45} rotationY={0.25} />
        </group>
        <group position={[SIGN[0] + 1.5, 0, SIGN[2] + 2]} scale={Math.max(0.001, popH)}>
          <Hippo frame={frame + 7} mood="happy" jump={0.4} rotationY={-0.25} />
        </group>
        {/* 长颈鹿从木牌右上角探出头 */}
        <group position={[SIGN[0] + 1.7, (1 - popG) * -7, SIGN[2] - 1.7]}>
          <Giraffe frame={frame} rotationY={-0.3} talking={frame > 60 && frame < 100} scale={2.05} />
        </group>
      </Stadium>
    </Frame3D>
  );
};

/** 结尾页背景：镜头绕运动场慢慢转 */
export const Outro3DBackground: React.FC = () => {
  const frame = useCurrentFrame();
  const a = 0.6 + frame * 0.004;
  const cam: CamState = {pos: [Math.sin(a) * 24, 14, Math.cos(a) * 24], target: [0, 0, 0], fov: 50};
  return (
    <Frame3D cam={cam}>
      <Stadium frame={frame} cheer={1}>
        <Runner who="pig" frame={frame} s={total(R1)} mood="happy" />
        <Runner who="hippo" frame={frame} s={total(R2)} mood="happy" />
        <Giraffe frame={frame} position={REF} rotationY={0.4} />
      </Stadium>
    </Frame3D>
  );
};

// ---------- 各幕 ----------

export const Race3D: React.FC<{visual: Race3DVisual; cues: Cue[]}> = ({visual, cues}) => {
  const frame = useCurrentFrame();
  const at = (i: number) => cueFrame(cues, i, 15 + i * 75);
  const fade = (start: number, len = 12) => interpolate(frame, [start, start + len], [0, 1], clamp);
  // 全景：从正前方高处往下看，整条跑道都在画面里，终点拱门不挡人
  // 目标点放在跑道前方，让跑道落在画面中上部，下方留给标签和字幕
  const overview: CamState = {pos: [0.8, 24, 21], target: [0.6, 0, 4.2], fov: 50};

  if (visual.scene === 'unfair') {
    // 同一起跑线出发、速度一样；小猪到终点时，小河马还差 π×1.25
    const runStart = at(1) + 18;
    const runEnd = Math.max(runStart + 90, at(2) - 4);
    const L = total(R1);
    const s = interpolate(frame, [runStart, runEnd], [0, L], clamp);
    const running = frame > runStart && frame < runEnd;
    const done = frame >= runEnd;
    const mid = pos3((R1 + R2) / 2, s);
    // 镜头：开场看起跑线 → 跑步时跟拍 → 结束时升高看全场
    const follow: CamState = {pos: [mid.x + 6, 7, mid.z + 11], target: [mid.x, 0.8, mid.z], fov: 48};
    const start: CamState = {pos: [CX + 5, 4.5, CZ - R_OUT + 9], target: [CX, 1, CZ - (R1 + R2) / 2], fov: 45};
    const cam =
      frame < runStart
        ? camAt(frame, [
            {f: 0, cam: overview},
            {f: at(0) + 60, cam: start},
          ])
        : frame < runEnd
          ? camAt(frame, [
              {f: runStart, cam: start},
              {f: runStart + 25, cam: follow},
              {f: runEnd, cam: follow},
            ])
          : camAt(frame, [
              {f: runEnd, cam: follow},
              {f: runEnd + 40, cam: overview},
            ]);
    const gapP = interpolate(frame, [runEnd + 20, runEnd + 50], [0, 1], clamp);
    const head = project([REF[0], 4.2, REF[2]], cam);
    return (
      <Frame3D
        cam={cam}
        overlay={
          <>
            <Bubble x={head.x - 40} y={head.y - 70} text="预备——跑！" frame={frame} start={at(1)} until={runStart + 30} />
            <Bubble x={head.x - 40} y={head.y - 70} text="这公平吗？" frame={frame} start={at(2) + 10} />
            <Pill x={540} y={ROW1} text="同一条起跑线出发" color={c.blue} opacity={fade(at(0) + 10)} />
            <Pill x={540} y={ROW2} text="小猪到终点时，小河马还差一段！" color={c.red} opacity={gapP} />
          </>
        }
      >
        <Stadium frame={frame} cheer={running ? 1 : 0.4} archOpacity={1 - fade(runEnd, 30)}>
          <GlowStrip R={R2} s0={L} s1={L + (total(R2) - L) * gapP} color={palette.red} width={0.7} opacity={gapP} />
          <Runner who="pig" frame={frame} s={s} running={running} mood={done ? 'happy' : 'normal'} jump={0.45} />
          <Runner who="hippo" frame={frame} s={s} running={running} mood={done ? 'sad' : 'normal'} />
          <Giraffe
            frame={frame}
            position={REF}
            rotationY={0.4}
            whistle={frame >= at(1) && frame < runStart + 10}
            talking={frame >= at(2)}
          />
        </Stadium>
      </Frame3D>
    );
  }

  // 俯视机位：从终点那一侧往弯道看，跑道竖着放进竖屏，弯道在上、终点在下
  const top: CamState = {pos: [14, 34, 0], target: [2.4, 0, 0], fov: 50};
  const refHead = (cam: CamState) => project([REF[0], 4.2, REF[2]], cam);

  if (visual.scene === 'curve') {
    // 1 直道亮绿色；2 内道弯道亮蓝、外道弯道亮黄
    const pS = interpolate(frame, [at(1), at(1) + 30], [0, 1], clamp);
    const pA = interpolate(frame, [at(2), at(2) + 35], [0, 1], clamp);
    const cam = camAt(frame, [
      {f: 0, cam: overview},
      {f: at(0) + 45, cam: top},
    ]);
    const longP = pos3(R_OUT + 1.2, Math.PI * (R_OUT + 1.2) * 0.72);
    const long = project([longP.x, 0, longP.z], cam);
    const short = project([CX - (R_IN - 1.4), 0, CZ], cam);
    const head = refHead(cam);
    const divider = fade(at(0) + 30);
    return (
      <Frame3D
        cam={cam}
        overlay={
          <>
            <g opacity={fade(at(2) + 30)} fontFamily={theme.font} fontWeight={900} fontSize={60} paintOrder="stroke" stroke={c.ink} strokeWidth={9} textAnchor="middle">
              <text x={long.x} y={long.y + 20} fill={c.gold}>长</text>
              <text x={short.x} y={short.y + 20} fill="#60a5fa">短</text>
            </g>
            <Bubble x={head.x} y={head.y - 70} text="拆开看看！" frame={frame} start={at(0) + 5} until={at(2)} />
            <Bubble x={head.x} y={head.y - 70} text="弯道不一样！" frame={frame} start={at(2) + 10} />
            <Pill x={540} y={ROW1} text="直道：两条一样长" color={c.green} opacity={fade(at(1) + 20)} />
            <Pill x={540} y={ROW2} text="弯道：外道更长！" color={c.gold} textColor={c.ink} opacity={fade(at(2) + 25)} />
          </>
        }
      >
        <Stadium frame={frame} archOpacity={0}>
          {/* 弯道和直道的分界 */}
          <mesh position={[CX, 0.1, CZ + (R_IN + R_OUT) / 2]}>
            <boxGeometry args={[0.12, 0.04, R_OUT - R_IN + 0.8]} />
            <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.6} transparent opacity={divider} />
          </mesh>
          {[R1, R2].map((R) => (
            <GlowStrip key={R} R={R} s0={Math.PI * R} s1={Math.PI * R + STRAIGHT * pS} color={palette.green} opacity={pS > 0 ? 1 : 0} />
          ))}
          <GlowStrip R={R1} s0={0} s1={Math.PI * R1 * pA} color={palette.blue} opacity={pA > 0 ? 1 : 0} />
          <GlowStrip R={R2} s0={0} s1={Math.PI * R2 * pA} color={palette.gold} opacity={pA > 0 ? 1 : 0} />
          <Runner who="pig" frame={frame} s={0} />
          <Runner who="hippo" frame={frame} s={0} />
          <Giraffe frame={frame} position={REF} rotationY={0.9} talking={frame >= at(0) && frame < at(0) + 40 || frame >= at(2) + 10 && frame < at(2) + 50} />
        </Stadium>
      </Frame3D>
    );
  }

  if (visual.scene === 'route') {
    // 0 发光线沿内道跑一遍；1 标出半个圆；2 另外半圈变透明、打叉
    const L = total(R1);
    const p = interpolate(frame, [at(0) + 10, at(0) + 85], [0, 1], clamp);
    const tip = pos3(R1, p * L);
    const ghost = fade(at(2), 15);
    const cam = camAt(frame, [
      {f: 0, cam: top},
      {f: at(2), cam: top},
      {f: at(2) + 40, cam: {pos: [17, 33, 0], target: [2.0, 0, 0], fov: 52}},
    ]);
    const half = project([CX - R_IN + 1.6, 0, CZ], cam);
    const cross = project([CX + R2 * 0.62, 0, CZ - 0.4], cam);
    const xp = interpolate(frame, [at(2) + 10, at(2) + 22], [0, 1], clamp);
    return (
      <Frame3D
        cam={cam}
        overlay={
          <>
            <Pill x={half.x + 40} y={half.y} text="半个圆" color={c.gold} textColor={c.ink} opacity={fade(at(1) + 5)} />
            <g opacity={ghost} transform={`translate(${cross.x} ${cross.y})`}>
              <line x1={-60 * xp} y1={-60 * xp} x2={60 * xp} y2={60 * xp} stroke={c.red} strokeWidth={18} strokeLinecap="round" />
              <line x1={60 * xp} y1={-60 * xp} x2={-60 * xp} y2={60 * xp} stroke={c.red} strokeWidth={18} strokeLinecap="round" />
            </g>
            <Pill x={cross.x} y={cross.y + 110} text="这半圈不跑！" color={c.red} opacity={fade(at(2) + 20)} size={34} />
            <Pill x={540} y={ROW1} text="200 米 ＝ 一个弯道 ＋ 直道" color={c.blue} opacity={fade(at(0) + 80)} />
            <Pill x={540} y={ROW2} text="弯道是半圆" color={c.gold} textColor={c.ink} opacity={fade(at(1) + 15)} />
          </>
        }
      >
        <Stadium frame={frame} archOpacity={0}>
          <GlowStrip R={R1} s0={0} s1={Math.max(0.02, p * L)} color={palette.gold} opacity={p > 0 ? 1 : 0} width={0.45} />
          {p > 0 && p < 1 ? (
            <mesh position={[tip.x, 0.5, tip.z]}>
              <sphereGeometry args={[0.35, 24, 16]} />
              <meshStandardMaterial color="#fff7c2" emissive="#ffd43b" emissiveIntensity={1.5} toneMapped={false} />
            </mesh>
          ) : null}
          {/* 另外半圈：右侧的半圆，半透明白色 */}
          {[R1, R2].map((R) => (
            <mesh key={R} rotation={[-Math.PI / 2, 0, 0]} position={[CX, 0.12, CZ]}>
              <ringGeometry args={[R - 0.18, R + 0.18, 96, 1, -Math.PI / 2, Math.PI]} />
              <meshBasicMaterial color="#ffffff" transparent opacity={ghost * 0.75} depthWrite={false} />
            </mesh>
          ))}
          <Runner who="pig" frame={frame} s={p * L} running={p > 0 && p < 1} mood={p >= 1 ? 'happy' : 'normal'} jump={0.35} />
          <Runner who="hippo" frame={frame} s={0} />
          <Giraffe frame={frame} position={REF} rotationY={0.9} talking={frame >= at(2) && frame < at(2) + 45} />
        </Stadium>
      </Frame3D>
    );
  }

  if (visual.scene === 'ropes') {
    // 0 两段弯道拉直成两根彩条；1 写出两个算式；2 相减、多出的一截变红；3 得数
    const K = 0.42;
    const X0 = -3.3;
    const lenIn = Math.PI * R1 * K;
    const lenOut = Math.PI * R2 * K;
    const extra = lenOut - lenIn;
    const zOut = -9.8;
    const zIn = -8.4;
    const grow = interpolate(frame, [at(0) + 10, at(0) + 55], [0, 1], clamp);
    const redP = fade(at(2) + 10, 15);
    const cam: CamState = {pos: [0.9, 14, 9], target: [0.9, 0, -4.2], fov: 50};
    const labelOut = project([X0, 0.6, zOut], cam);
    const labelIn = project([X0, 0.6, zIn], cam);
    const extraP = project([X0 + lenIn + extra / 2, 0.6, zOut], cam);
    const markTop = project([X0 + lenIn, 0.5, zOut - 0.4], cam);
    const markBot = project([X0 + lenIn, 0.5, zIn + 0.4], cam);
    const line = (i: number, extraDelay = 0) => fade(at(i) + extraDelay, 12);
    const rows: {text: string; y: number; o: number; indent?: number; gold?: boolean}[] = [
      {text: '外道弯道 ＝ π×(r+1.25)', y: 930, o: line(1)},
      {text: '内道弯道 ＝ π×r', y: 1020, o: line(1, 25)},
      {text: '相差 ＝ π×(r+1.25) − π×r', y: 1110, o: line(2)},
      {text: '＝ π×1.25', y: 1200, o: line(2, 35), indent: 120},
      {text: '＝ 3.14×1.25 ＝ 3.925（米）', y: 1300, o: line(3), gold: true},
    ];
    const bar = (len: number, z: number, color: string, extraNode?: React.ReactNode) => (
      <group>
        <mesh position={[X0 + (len * grow) / 2, 0.35, z]} scale={[Math.max(0.001, grow), 1, 1]} castShadow>
          <boxGeometry args={[len, 0.45, 0.7]} />
          <meshPhysicalMaterial color={color} roughness={0.35} clearcoat={0.6} emissive={color} emissiveIntensity={0.15} />
        </mesh>
        {extraNode}
      </group>
    );
    return (
      <Frame3D
        cam={cam}
        overlay={
          <>
            <g fontFamily={theme.font} fontWeight={900} fontSize={36} paintOrder="stroke" stroke="#fff" strokeWidth={8} fill={c.ink} opacity={fade(at(0) + 40)}>
              <text x={labelOut.x} y={labelOut.y - 30}>外道弯道（半圆）</text>
              <text x={labelIn.x} y={labelIn.y + 70}>内道弯道（半圆）</text>
            </g>
            <line x1={markTop.x} y1={markTop.y - 30} x2={markBot.x} y2={markBot.y + 30} stroke={c.ink} strokeWidth={5} strokeDasharray="12 9" opacity={redP} />
            <Pill x={extraP.x} y={extraP.y - 80} text="多出 π×1.25" color={c.red} opacity={redP} size={34} />
            {/* 黑板 */}
            <g opacity={fade(at(1) - 10)}>
              <rect x={50} y={830} width={980} height={560} rx={28} fill={c.boardFrame} stroke={c.ink} strokeWidth={5} />
              <rect x={74} y={854} width={932} height={512} rx={16} fill={c.board} />
              {rows.map((r) =>
                r.gold ? (
                  <g key={r.text} opacity={r.o}>
                    <rect x={100} y={r.y - 58} width={880} height={84} rx={18} fill="none" stroke={c.gold} strokeWidth={5} />
                    <text x={130} y={r.y} fontSize={52} fontWeight={900} fill={c.gold} fontFamily={theme.font}>
                      {r.text}
                    </text>
                  </g>
                ) : (
                  <text key={r.text} x={120 + (r.indent ?? 0)} y={r.y} fontSize={50} fontWeight={800} fill={c.chalk} fontFamily={theme.font} opacity={r.o}>
                    {r.text}
                  </text>
                ),
              )}
            </g>
          </>
        }
      >
        <Stadium frame={frame} archOpacity={0}>
          {bar(lenOut, zOut, palette.gold, (
            <mesh position={[X0 + lenIn + extra / 2, 0.37, zOut]} scale={[1, 1, 1]}>
              <boxGeometry args={[extra, 0.5, 0.76]} />
              <meshStandardMaterial color={palette.red} emissive={palette.red} emissiveIntensity={0.5} transparent opacity={redP * (grow >= 1 ? 1 : 0)} />
            </mesh>
          ))}
          {bar(lenIn, zIn, palette.blue)}
          {/* 两个运动员站在彩条后面看 */}
          <Pig frame={frame} position={[-0.6, 0, zOut - 1.4]} mood={frame >= at(3) ? 'happy' : 'normal'} jump={0.35} scale={1.1} />
          <Hippo frame={frame} position={[2.6, 0, zOut - 1.4]} mood={frame >= at(3) ? 'happy' : 'normal'} jump={0.35} scale={1.05} />
        </Stadium>
      </Frame3D>
    );
  }

  if (visual.scene === 'mistake') {
    // 0 作业本；1 圈出两个 2π；2 划掉 7.85，写上正确答案
    const stage = frame >= at(2) + 10 ? 2 : frame >= at(1) + 10 ? 1 : 0;
    const cam = camAt(frame, [
      {f: 0, cam: {pos: [0.5, 18, 13], target: [0.5, 0, 3.8], fov: 50}},
      {f: at(0) + 40, cam: {pos: [0.5, 14, 10.7], target: [0.5, 0, 3.8], fov: 50}},
    ]);
    const cmp = fade(at(1) + 30);
    return (
      <Frame3D
        cam={cam}
        overlay={
          <g opacity={cmp}>
            <circle cx={260} cy={1170} r={62} fill="none" stroke={c.blue} strokeWidth={14} />
            <path d={`M ${760} ${1108} A 62 62 0 0 0 ${760} ${1232}`} fill="none" stroke={c.gold} strokeWidth={14} />
            <path d={`M ${760} ${1108} A 62 62 0 0 1 ${760} ${1232}`} fill="none" stroke="#fff" strokeWidth={6} strokeDasharray="10 10" />
            <Pill x={260} y={ROW1 + 10} text="2πr：一整圈" color={c.blue} size={34} />
            <Pill x={760} y={ROW1 + 10} text="πr：半圈" color={c.gold} textColor={c.ink} size={34} />
            <Pill x={540} y={ROW2 + 20} text="正确答案：3.925 米" color={c.green} opacity={fade(at(2) + 25)} />
          </g>
        }
      >
        <Stadium frame={frame} archOpacity={0}>
          <group position={[0.5, 0.2, 1.3]} rotation={[0, 0.05, 0]}>
            <mesh position={[0, -0.08, 0]} castShadow receiveShadow>
              <boxGeometry args={[4.9, 0.16, 6.3]} />
              <meshPhysicalMaterial color="#2f6fd6" roughness={0.5} clearcoat={0.4} />
            </mesh>
            <NotebookPage stage={stage} />
          </group>
          <Pig frame={frame} position={[-1.7, 0, -2.7]} mood={stage === 2 ? 'happy' : 'normal'} jump={0.35} scale={1.1} />
          <Hippo frame={frame} position={[2.6, 0, -2.7]} mood={stage === 2 ? 'happy' : 'normal'} jump={0.35} scale={1.05} />
        </Stadium>
      </Frame3D>
    );
  }

  // fair：0 小河马往前站 3.925 米；1 吹哨起跑；2 同时到达
  const walkStart = at(0) + 15;
  const walkEnd = walkStart + 50;
  const sH0 = interpolate(frame, [walkStart, walkEnd], [0, STAGGER], clamp);
  const runStart = at(1) + 25;
  const runEnd = Math.max(runStart + 90, at(2) + 10);
  const L = total(R1);
  const d = interpolate(frame, [runStart, runEnd], [0, L], clamp);
  const running = frame > runStart && frame < runEnd;
  const done = frame >= runEnd;
  const markP = fade(walkEnd, 15);
  const mid = pos3((R1 + R2) / 2, d + STAGGER / 2);
  const follow: CamState = {pos: [mid.x + 9, 13, mid.z + 7], target: [mid.x, 0.6, mid.z], fov: 48};
  const cam =
    frame < runStart
      ? camAt(frame, [
          {f: 0, cam: top},
          {f: walkStart, cam: top},
        ])
      : frame < runEnd + 5
        ? camAt(frame, [
            {f: runStart, cam: top},
            {f: runStart + 30, cam: follow},
            {f: runEnd - 10, cam: follow},
          ])
        : camAt(frame, [
            {f: runEnd + 5, cam: follow},
            {f: runEnd + 50, cam: {pos: [X_FIN + 9, 15, CZ + R1 + 13], target: [X_FIN - 2.5, 0.5, CZ + R1 - 1.5], fov: 48}},
          ]);
  const markLabel = project([CX - (R_OUT + 1.2) * Math.sin(STAGGER / R2 / 2), 0, CZ - (R_OUT + 1.2) * Math.cos(STAGGER / R2 / 2)], cam);
  const head = refHead(cam);
  return (
    <Frame3D
      cam={cam}
      overlay={
        <>
          {frame < runStart ? (
            <Pill x={markLabel.x} y={markLabel.y} text="3.925 米" color={c.gold} textColor={c.ink} size={36} opacity={markP} />
          ) : null}
          <Bubble x={head.x} y={head.y - 70} text="嘟——！" frame={frame} start={at(1)} until={runStart + 30} />
          <Bubble x={head.x} y={head.y - 70} text="公平啦！" frame={frame} start={runEnd + 10} />
          <Pill x={540} y={ROW1} text="外道往前站 3.925 米" color={c.blue} opacity={fade(walkEnd + 10)} />
          <Pill x={540} y={ROW2} text="同时到达！" color={c.gold} textColor={c.ink} size={46} opacity={fade(runEnd)} />
          <Confetti frame={frame} start={runEnd} />
        </>
      }
    >
      <Stadium frame={frame} cheer={running || done ? 1 : 0.4} staggerOpacity={markP} archOpacity={0}>
        <GlowStrip R={R2} s0={0} s1={Math.max(0.02, sH0)} color={palette.gold} width={0.6} opacity={frame >= walkStart && frame < runStart + 10 ? 1 : 0} />
        <Runner who="pig" frame={frame} s={d} running={running} mood={done ? 'happy' : 'normal'} jump={0.45} />
        <Runner who="hippo" frame={frame} s={sH0 + d} running={running || (frame > walkStart && frame < walkEnd)} mood={done ? 'happy' : 'normal'} jump={0.45} />
        <Giraffe frame={frame} position={REF} rotationY={0.9} whistle={frame >= at(1) && frame < runStart + 15} flag={done} talking={done} />
      </Stadium>
    </Frame3D>
  );
};

const NotebookPage: React.FC<{stage: number}> = ({stage}) => {
  const texture = useMemo(() => notebookTexture(stage), [stage]);
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} receiveShadow>
      <planeGeometry args={[4.6, 6.1]} />
      <meshStandardMaterial map={texture} roughness={0.8} />
    </mesh>
  );
};

/** 作业本纸面：按 stage 画出错题、红圈和改正 */
const notebookTexture = (stage: number) => {
  const W = 768;
  const H = 1018;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#fffdf4';
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#bcd7f5';
  ctx.lineWidth = 3;
  for (let y = 200; y < H; y += 150) {
    ctx.beginPath();
    ctx.moveTo(30, y);
    ctx.lineTo(W - 30, y);
    ctx.stroke();
  }
  ctx.strokeStyle = '#f4a6a6';
  ctx.beginPath();
  ctx.moveTo(80, 0);
  ctx.lineTo(80, H);
  ctx.stroke();
  const hand = '"KaiTi", "STKaiti", "楷体", serif';
  ctx.fillStyle = '#8a8f98';
  ctx.font = `700 40px ${hand}`;
  ctx.fillText('作业本 · 第 2 题', 110, 110);

  const pen = '#1c4fd1';
  ctx.font = `700 54px ${hand}`;
  ctx.fillStyle = pen;
  const L1 = 300;
  const L2 = 450;
  const L3 = 600;
  const L4 = 750;
  const x0 = 110;
  const part1 = '2π';
  const part2 = '×(r+1.25) − ';
  const part3 = '2π';
  const part4 = 'r';
  const w1 = ctx.measureText(part1).width;
  const w2 = ctx.measureText(part2).width;
  const w3 = ctx.measureText(part3).width;
  ctx.fillText(part1 + part2 + part3 + part4, x0, L1);
  ctx.fillText('= 2π×1.25', x0, L2);
  ctx.fillText('= 7.85（米）', x0, L3);

  const red = '#e03131';
  if (stage >= 1) {
    ctx.strokeStyle = red;
    ctx.lineWidth = 7;
    for (const [x, w] of [
      [x0, w1],
      [x0 + w1 + w2, w3],
    ]) {
      ctx.beginPath();
      ctx.ellipse(x + w / 2, L1 - 20, w / 2 + 18, 46, -0.05, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = red;
    ctx.font = `800 46px ${hand}`;
    ctx.fillText('一整圈！', 500, L2 - 10);
  }
  if (stage >= 2) {
    ctx.strokeStyle = red;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(x0 - 10, L3 - 18);
    ctx.lineTo(x0 + 360, L3 - 24);
    ctx.stroke();
    ctx.fillStyle = '#2f9e44';
    ctx.font = `800 52px ${hand}`;
    ctx.fillText('✓ π×1.25 = 3.925（米）', x0 - 10, L4);
    // 红色印章
    ctx.save();
    ctx.translate(560, 880);
    ctx.rotate(-0.18);
    ctx.strokeStyle = red;
    ctx.lineWidth = 7;
    ctx.strokeRect(-150, -48, 300, 96);
    ctx.fillStyle = red;
    ctx.font = '900 52px "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('多算了一倍', 0, 2);
    ctx.restore();
  }
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};

export {Confetti, X_FIN};
