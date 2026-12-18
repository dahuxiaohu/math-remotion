import React, {useMemo} from 'react';
import * as THREE from 'three';

/*
 * 原创 3D 角色，全部用基本几何体拼成，黏土玩具质感。
 * 原点在脚底，角色面朝 +z。
 * running：跑步摆臂摆腿；mood：happy 跳起来，sad 低头。
 */

export type Mood = 'normal' | 'happy' | 'sad';

type CharProps = {
  frame: number;
  position?: [number, number, number];
  rotationY?: number;
  scale?: number;
  running?: boolean;
  mood?: Mood;
  /** 跳起的高度（happy 时生效） */
  jump?: number;
  bib?: string;
};

const clay = (color: string, rough = 0.5) => (
  <meshPhysicalMaterial color={color} roughness={rough} clearcoat={0.35} clearcoatRoughness={0.4} sheen={0.3} sheenColor="#ffffff" />
);

/** 眨眼：大约每 3 秒眨一次 */
const blink = (frame: number, seed: number) => {
  const t = (frame + seed * 37) % 95;
  return t < 4 ? 0.12 : 1;
};

const Eye: React.FC<{position: [number, number, number]; r: number; frame: number; seed: number; sad?: boolean}> = ({
  position,
  r,
  frame,
  seed,
  sad,
}) => (
  <group position={position} scale={[1, blink(frame, seed) * (sad ? 0.75 : 1), 1]}>
    <mesh>
      <sphereGeometry args={[r, 20, 16]} />
      <meshPhysicalMaterial color="#ffffff" roughness={0.2} clearcoat={1} />
    </mesh>
    <mesh position={[0, -r * 0.08, r * 0.62]}>
      <sphereGeometry args={[r * 0.58, 18, 14]} />
      <meshPhysicalMaterial color="#1b1b1f" roughness={0.15} clearcoat={1} />
    </mesh>
    <mesh position={[r * 0.22, r * 0.2, r * 1.08]}>
      <sphereGeometry args={[r * 0.17, 10, 8]} />
      <meshBasicMaterial color="#ffffff" />
    </mesh>
  </group>
);

/** 号码布：白底彩边，中间写号码 */
const Bib: React.FC<{text: string; color: string; position: [number, number, number]; size?: number}> = ({text, color, position, size = 0.36}) => {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = color;
    ctx.lineWidth = 12;
    ctx.strokeRect(6, 6, 116, 116);
    ctx.fillStyle = color;
    ctx.font = '900 84px "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 64, 70);
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [text, color]);
  return (
    <mesh position={position}>
      <planeGeometry args={[size, size]} />
      <meshStandardMaterial map={texture} roughness={0.6} />
    </mesh>
  );
};

/** 跑步时的身体姿态：腿、手臂摆动幅度和上下起伏 */
const pose = (frame: number, running?: boolean, mood?: Mood, jump = 0, seed = 0) => {
  const swing = running ? Math.sin(frame * 0.75 + seed) : 0;
  const bob = running ? Math.abs(Math.sin(frame * 0.75 + seed)) * 0.09 : Math.sin(frame * 0.08 + seed) * 0.015;
  const hop = mood === 'happy' ? Math.abs(Math.sin(frame * 0.22 + seed)) * jump : 0;
  const lean = running ? 0.18 : 0;
  const arms = mood === 'happy' && !running ? -2.4 + Math.sin(frame * 0.3 + seed) * 0.3 : swing * 0.9;
  return {swing, bob, hop, lean, arms};
};

/** 小猪：粉色、圆滚滚，戴蓝色运动头带，1 号 */
export const Pig: React.FC<CharProps> = ({frame, position = [0, 0, 0], rotationY = 0, scale = 1, running, mood = 'normal', jump = 0.5, bib = '1'}) => {
  const {swing, bob, hop, lean, arms} = pose(frame, running, mood, jump, 0);
  const pink = '#f6a5b8';
  const pinkDark = '#e98aa2';
  const headTilt = mood === 'sad' ? 0.35 : 0;
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <group position={[0, bob + hop, 0]} rotation={[lean, 0, 0]}>
        {/* 腿 */}
        {[-1, 1].map((side) => (
          <group key={side} position={[side * 0.2, 0.42, 0]} rotation={[side * swing * 0.9, 0, 0]}>
            <mesh position={[0, -0.2, 0]} castShadow>
              <capsuleGeometry args={[0.11, 0.2, 6, 12]} />
              {clay(pink)}
            </mesh>
            <mesh position={[0, -0.38, 0.04]} castShadow>
              <sphereGeometry args={[0.12, 14, 10]} />
              {clay('#7a4b3a', 0.4)}
            </mesh>
          </group>
        ))}
        {/* 身体 */}
        <mesh position={[0, 0.75, 0]} scale={[1, 1.05, 0.95]} castShadow>
          <sphereGeometry args={[0.46, 32, 24]} />
          {clay(pink)}
        </mesh>
        {/* 运动背心 */}
        <mesh position={[0, 0.72, 0]} scale={[1.02, 0.72, 0.97]}>
          <sphereGeometry args={[0.465, 32, 24, 0, Math.PI * 2, Math.PI * 0.32, Math.PI * 0.5]} />
          {clay('#38bdf8', 0.45)}
        </mesh>
        <Bib text={bib} color="#2563eb" position={[0, 0.78, 0.45]} />
        {/* 手臂 */}
        {[-1, 1].map((side) => (
          <group key={side} position={[side * 0.44, 0.92, 0]} rotation={[side * -arms * (running ? 1 : 0) + (running ? 0 : 0), 0, side * (mood === 'happy' && !running ? arms * -0.45 : 0.35)]}>
            <mesh position={[0, -0.18, 0]} castShadow>
              <capsuleGeometry args={[0.09, 0.22, 6, 12]} />
              {clay(pink)}
            </mesh>
          </group>
        ))}
        {/* 尾巴 */}
        <mesh position={[0, 0.7, -0.45]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.08, 0.03, 8, 16, Math.PI * 1.6]} />
          {clay(pinkDark)}
        </mesh>
        {/* 头 */}
        <group position={[0, 1.38, 0.04]} rotation={[headTilt, 0, 0]}>
          <mesh castShadow scale={[1.05, 0.95, 1]}>
            <sphereGeometry args={[0.43, 32, 24]} />
            {clay(pink)}
          </mesh>
          {/* 鼻子 */}
          <mesh position={[0, -0.06, 0.42]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.17, 0.18, 0.13, 24]} />
            {clay(pinkDark, 0.4)}
          </mesh>
          {[-1, 1].map((side) => (
            <mesh key={side} position={[side * 0.06, -0.06, 0.49]} scale={[0.7, 1, 0.5]}>
              <sphereGeometry args={[0.04, 10, 8]} />
              <meshStandardMaterial color="#8a3d55" />
            </mesh>
          ))}
          {/* 嘴 */}
          <mesh position={[0, -0.26, 0.34]} rotation={[0.4, 0, 0]} scale={[1, mood === 'sad' ? 0.4 : 1, 1]}>
            <torusGeometry args={[0.08, 0.02, 8, 16, Math.PI]} />
            <meshStandardMaterial color="#8a3d55" />
          </mesh>
          <Eye position={[-0.16, 0.12, 0.33]} r={0.085} frame={frame} seed={1} sad={mood === 'sad'} />
          <Eye position={[0.16, 0.12, 0.33]} r={0.085} frame={frame} seed={1} sad={mood === 'sad'} />
          {/* 腮红 */}
          {[-1, 1].map((side) => (
            <mesh key={side} position={[side * 0.3, -0.08, 0.27]} scale={[1, 0.6, 0.4]}>
              <sphereGeometry args={[0.07, 12, 8]} />
              <meshStandardMaterial color="#ff7f9f" transparent opacity={0.7} />
            </mesh>
          ))}
          {/* 耳朵 */}
          {[-1, 1].map((side) => (
            <mesh key={side} position={[side * 0.27, 0.36, -0.02]} rotation={[0.3, 0, side * -0.5]} castShadow>
              <coneGeometry args={[0.12, 0.25, 16]} />
              {clay(pinkDark)}
            </mesh>
          ))}
          {/* 运动头带 */}
          <mesh position={[0, 0.2, 0]} rotation={[Math.PI / 2 - 0.15, 0, 0]}>
            <torusGeometry args={[0.39, 0.05, 12, 40]} />
            {clay('#2563eb', 0.4)}
          </mesh>
        </group>
      </group>
      {/* 地面阴影补强（软软的一团） */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 0]}>
        <circleGeometry args={[0.45, 24]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.12} depthWrite={false} />
      </mesh>
    </group>
  );
};

/** 小河马：淡紫色、大嘴巴、两颗小门牙，戴红色头带，2 号 */
export const Hippo: React.FC<CharProps> = ({frame, position = [0, 0, 0], rotationY = 0, scale = 1, running, mood = 'normal', jump = 0.5, bib = '2'}) => {
  const {swing, bob, hop, lean, arms} = pose(frame, running, mood, jump, 1.3);
  const skin = '#a996d8';
  const light = '#c9bcef';
  const headTilt = mood === 'sad' ? 0.35 : 0;
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <group position={[0, bob + hop, 0]} rotation={[lean, 0, 0]}>
        {[-1, 1].map((side) => (
          <group key={side} position={[side * 0.26, 0.42, 0]} rotation={[side * swing * 0.8, 0, 0]}>
            <mesh position={[0, -0.2, 0]} castShadow>
              <capsuleGeometry args={[0.15, 0.18, 6, 12]} />
              {clay(skin)}
            </mesh>
          </group>
        ))}
        <mesh position={[0, 0.82, 0]} scale={[1.05, 1, 0.95]} castShadow>
          <sphereGeometry args={[0.58, 32, 24]} />
          {clay(skin)}
        </mesh>
        <mesh position={[0, 0.76, 0.12]} scale={[0.85, 0.85, 0.8]}>
          <sphereGeometry args={[0.55, 32, 24]} />
          {clay(light)}
        </mesh>
        <Bib text={bib} color="#dc2626" position={[0, 0.86, 0.58]} size={0.4} />
        {[-1, 1].map((side) => (
          <group key={side} position={[side * 0.56, 1.02, 0]} rotation={[side * -arms * (running ? 1 : 0), 0, side * (mood === 'happy' && !running ? arms * -0.45 : 0.4)]}>
            <mesh position={[0, -0.2, 0]} castShadow>
              <capsuleGeometry args={[0.12, 0.24, 6, 12]} />
              {clay(skin)}
            </mesh>
          </group>
        ))}
        <group position={[0, 1.56, 0.06]} rotation={[headTilt, 0, 0]}>
          <mesh castShadow scale={[1, 0.9, 0.95]}>
            <sphereGeometry args={[0.42, 32, 24]} />
            {clay(skin)}
          </mesh>
          {/* 大嘴巴 */}
          <mesh position={[0, -0.16, 0.3]} scale={[1.3, 0.85, 0.95]} castShadow>
            <sphereGeometry args={[0.32, 32, 24]} />
            {clay(light)}
          </mesh>
          {[-1, 1].map((side) => (
            <mesh key={side} position={[side * 0.13, -0.02, 0.58]} scale={[1, 0.7, 0.5]}>
              <sphereGeometry args={[0.045, 10, 8]} />
              <meshStandardMaterial color="#5b4b8a" />
            </mesh>
          ))}
          {/* 嘴线和门牙 */}
          <mesh position={[0, -0.26, 0.55]} rotation={[0.2, 0, 0]} scale={[1.3, mood === 'sad' ? 0.35 : 1, 1]}>
            <torusGeometry args={[0.12, 0.018, 8, 20, Math.PI]} />
            <meshStandardMaterial color="#5b4b8a" />
          </mesh>
          {[-1, 1].map((side) => (
            <mesh key={side} position={[side * 0.05, -0.33, 0.57]}>
              <boxGeometry args={[0.07, 0.08, 0.03]} />
              <meshPhysicalMaterial color="#ffffff" roughness={0.2} clearcoat={1} />
            </mesh>
          ))}
          <Eye position={[-0.17, 0.2, 0.3]} r={0.08} frame={frame} seed={2} sad={mood === 'sad'} />
          <Eye position={[0.17, 0.2, 0.3]} r={0.08} frame={frame} seed={2} sad={mood === 'sad'} />
          {[-1, 1].map((side) => (
            <mesh key={side} position={[side * 0.3, 0.34, -0.05]} scale={[1, 1, 0.6]} castShadow>
              <sphereGeometry args={[0.1, 16, 12]} />
              {clay('#8f7cc4')}
            </mesh>
          ))}
          <mesh position={[0, 0.26, -0.02]} rotation={[Math.PI / 2 - 0.12, 0, 0]}>
            <torusGeometry args={[0.37, 0.05, 12, 40]} />
            {clay('#ef4444', 0.4)}
          </mesh>
        </group>
      </group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 0]}>
        <circleGeometry args={[0.6, 24]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.12} depthWrite={false} />
      </mesh>
    </group>
  );
};

/** 长颈鹿裁判：黄色带棕色斑点，戴黑墨镜，脖子上挂口哨 */
export const Giraffe: React.FC<{
  frame: number;
  position?: [number, number, number];
  rotationY?: number;
  scale?: number;
  /** 说话时点头 */
  talking?: boolean;
  /** 吹哨：抬起手把口哨放到嘴边 */
  whistle?: boolean;
  /** 举起旗子 */
  flag?: boolean;
}> = ({frame, position = [0, 0, 0], rotationY = 0, scale = 1, talking, whistle, flag}) => {
  const yellow = '#f7c948';
  const spot = '#b7702f';
  const nod = talking ? Math.sin(frame * 0.5) * 0.08 : Math.sin(frame * 0.05) * 0.03;
  const spots = useMemo(
    () => [
      [0.25, 1.35, 0.3, 0.12],
      [-0.28, 1.25, 0.25, 0.1],
      [0.05, 1.05, 0.4, 0.11],
      [-0.1, 1.55, 0.36, 0.09],
      [0.3, 1.0, -0.2, 0.1],
      [-0.3, 1.45, -0.15, 0.1],
    ],
    [],
  );
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      {/* 腿 */}
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[side * 0.18, 0.45, 0]} castShadow>
            <cylinderGeometry args={[0.08, 0.09, 0.9, 14]} />
            {clay(yellow)}
          </mesh>
          <mesh position={[side * 0.18, 0.05, 0.03]} castShadow>
            <cylinderGeometry args={[0.1, 0.11, 0.1, 14]} />
            {clay('#5b3a1e', 0.4)}
          </mesh>
        </group>
      ))}
      {/* 身体，穿裁判条纹衫 */}
      <mesh position={[0, 1.3, 0]} castShadow>
        <capsuleGeometry args={[0.4, 0.4, 8, 20]} />
        {clay(yellow)}
      </mesh>
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} position={[0, 1.08 + i * 0.16, 0]}>
          <cylinderGeometry args={[0.412, 0.412, 0.08, 28]} />
          {clay(i % 2 ? '#ffffff' : '#111827', 0.5)}
        </mesh>
      ))}
      {spots.map(([x, y, z, r], i) => (
        <mesh key={i} position={[x, y + 0.45, z]} scale={[1, 1, 0.35]}>
          <sphereGeometry args={[r, 12, 8]} />
          {clay(spot)}
        </mesh>
      ))}
      {/* 手臂 */}
      <group position={[-0.42, 1.55, 0]} rotation={[0, 0, flag ? -2.6 : 0.3]}>
        <mesh position={[0, -0.28, 0]} castShadow>
          <capsuleGeometry args={[0.07, 0.4, 6, 12]} />
          {clay(yellow)}
        </mesh>
        {flag ? (
          <group position={[0, -0.6, 0]}>
            <mesh position={[0, -0.25, 0]}>
              <cylinderGeometry args={[0.025, 0.025, 0.8, 8]} />
              <meshStandardMaterial color="#e5e7eb" />
            </mesh>
            <mesh position={[0.2, -0.5, 0]} rotation={[0, 0, Math.sin(frame * 0.4) * 0.1]}>
              <boxGeometry args={[0.4, 0.28, 0.02]} />
              <meshStandardMaterial color="#ef4444" />
            </mesh>
          </group>
        ) : null}
      </group>
      <group position={[0.42, 1.55, 0]} rotation={[whistle ? -1.2 : 0, 0, whistle ? 0.6 : -0.3]}>
        <mesh position={[0, -0.28, 0]} castShadow>
          <capsuleGeometry args={[0.07, 0.4, 6, 12]} />
          {clay(yellow)}
        </mesh>
      </group>
      {/* 长脖子 */}
      <group position={[0, 1.85, 0.05]} rotation={[0.12 + nod * 0.5, 0, 0]}>
        <mesh position={[0, 0.65, 0]} castShadow>
          <cylinderGeometry args={[0.13, 0.19, 1.3, 18]} />
          {clay(yellow)}
        </mesh>
        {[
          [0.12, 0.35, 0.1],
          [-0.1, 0.7, 0.12],
          [0.11, 1.0, 0.08],
          [-0.05, 0.5, -0.14],
        ].map(([x, y, z], i) => (
          <mesh key={i} position={[x, y, z]} scale={[1, 1, 0.4]}>
            <sphereGeometry args={[0.07, 10, 8]} />
            {clay(spot)}
          </mesh>
        ))}
        {/* 口哨挂绳和口哨 */}
        <mesh position={[0, 0.12, 0.02]} rotation={[Math.PI / 2 + 0.3, 0, 0]}>
          <torusGeometry args={[0.2, 0.015, 8, 32]} />
          <meshStandardMaterial color="#ef4444" />
        </mesh>
        <mesh position={[0, whistle ? 1.25 : -0.05, whistle ? 0.45 : 0.24]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.05, 0.05, 0.16, 14]} />
          <meshStandardMaterial color="#e5e7eb" metalness={0.9} roughness={0.2} />
        </mesh>
        {/* 头 */}
        <group position={[0, 1.42, 0.06]} rotation={[nod, 0, 0]}>
          <mesh castShadow scale={[0.9, 0.85, 1.25]}>
            <sphereGeometry args={[0.3, 28, 20]} />
            {clay(yellow)}
          </mesh>
          <mesh position={[0, -0.08, 0.3]} scale={[0.85, 0.7, 0.8]} castShadow>
            <sphereGeometry args={[0.2, 24, 16]} />
            {clay('#fbe3a1')}
          </mesh>
          {[-1, 1].map((side) => (
            <mesh key={side} position={[side * 0.06, -0.05, 0.45]} scale={[1, 0.6, 0.5]}>
              <sphereGeometry args={[0.03, 8, 6]} />
              <meshStandardMaterial color="#6b4423" />
            </mesh>
          ))}
          {/* 嘴：酷酷的微笑 */}
          <mesh position={[0.02, -0.17, 0.4]} rotation={[0.3, 0, -0.2]}>
            <torusGeometry args={[0.07, 0.014, 8, 16, Math.PI * 0.8]} />
            <meshStandardMaterial color="#6b4423" />
          </mesh>
          {/* 小角 */}
          {[-1, 1].map((side) => (
            <group key={side} position={[side * 0.12, 0.28, -0.08]} rotation={[-0.2, 0, side * -0.15]}>
              <mesh position={[0, 0.1, 0]}>
                <cylinderGeometry args={[0.03, 0.035, 0.22, 10]} />
                {clay(yellow)}
              </mesh>
              <mesh position={[0, 0.23, 0]}>
                <sphereGeometry args={[0.055, 12, 10]} />
                {clay('#6b4423')}
              </mesh>
            </group>
          ))}
          {/* 耳朵 */}
          {[-1, 1].map((side) => (
            <mesh key={side} position={[side * 0.27, 0.12, -0.12]} rotation={[0, 0, side * -1.1]} scale={[0.5, 1, 0.3]}>
              <sphereGeometry args={[0.12, 12, 10]} />
              {clay(yellow)}
            </mesh>
          ))}
          {/* 黑墨镜 */}
          <group position={[0, 0.07, 0.3]}>
            {[-1, 1].map((side) => (
              <mesh key={side} position={[side * 0.12, 0, 0]} rotation={[0, side * 0.25, 0]}>
                <boxGeometry args={[0.2, 0.12, 0.04]} />
                <meshPhysicalMaterial color="#0b0b10" roughness={0.05} metalness={0.3} clearcoat={1} clearcoatRoughness={0.05} />
              </mesh>
            ))}
            <mesh position={[0, 0.03, 0.01]}>
              <boxGeometry args={[0.08, 0.025, 0.03]} />
              <meshStandardMaterial color="#111827" metalness={0.6} roughness={0.3} />
            </mesh>
            {/* 镜片上的高光 */}
            {[-1, 1].map((side) => (
              <mesh key={side} position={[side * 0.12 - 0.04, 0.025, 0.03]} rotation={[0, 0, 0.6]}>
                <planeGeometry args={[0.03, 0.08]} />
                <meshBasicMaterial color="#ffffff" transparent opacity={0.7} />
              </mesh>
            ))}
          </group>
        </group>
      </group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 0]}>
        <circleGeometry args={[0.5, 24]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.12} depthWrite={false} />
      </mesh>
    </group>
  );
};
