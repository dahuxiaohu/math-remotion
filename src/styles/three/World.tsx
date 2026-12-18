import React, {useLayoutEffect, useMemo} from 'react';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {
  CX,
  CZ,
  LANE,
  R_IN,
  R_OUT,
  STAGGER,
  R2,
  X_END,
  X_FIN,
  fullRange,
  pos3,
  seeded,
  stripGeometry,
  type CamState,
} from './track';

export const palette = {
  track: '#d9573b',
  trackDark: '#b5452e',
  line: '#ffffff',
  grass: '#6cc24a',
  grassDark: '#4fa83a',
  infield: '#7fd15a',
  skyTop: '#4aa8f0',
  skyBottom: '#d8f1ff',
  gold: '#ffc61a',
  blue: '#3b82f6',
  green: '#22c55e',
  red: '#ef4444',
  ink: '#2b2118',
};

/** 每帧把相机放到指定机位 */
export const CameraRig: React.FC<{cam: CamState}> = ({cam}) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    camera.fov = cam.fov;
    camera.near = 0.1;
    camera.far = 400;
    camera.position.set(...cam.pos);
    camera.lookAt(...cam.target);
    camera.updateProjectionMatrix();
  }, [camera, cam.fov, cam.pos[0], cam.pos[1], cam.pos[2], cam.target[0], cam.target[1], cam.target[2]]);
  return null;
};

/** 渐变天空球 */
const Sky: React.FC = () => {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: {
          top: {value: new THREE.Color(palette.skyTop)},
          bottom: {value: new THREE.Color(palette.skyBottom)},
        },
        vertexShader: `varying vec3 vPos; void main(){ vPos = (modelMatrix * vec4(position,1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vPos,1.0); }`,
        fragmentShader: `uniform vec3 top; uniform vec3 bottom; varying vec3 vPos; void main(){ float h = clamp(normalize(vPos).y * 1.6, 0.0, 1.0); gl_FragColor = vec4(mix(bottom, top, pow(h, 0.7)), 1.0); }`,
      }),
    [],
  );
  return (
    <mesh material={material}>
      <sphereGeometry args={[180, 32, 16]} />
    </mesh>
  );
};

/** 一朵由几个球拼成的云 */
const Cloud: React.FC<{position: [number, number, number]; scale?: number}> = ({position, scale = 1}) => (
  <group position={position} scale={scale}>
    {[
      [0, 0, 0, 2.2],
      [2.2, -0.3, 0.3, 1.6],
      [-2.1, -0.4, 0.2, 1.5],
      [1, 0.9, -0.2, 1.5],
      [-0.9, 0.7, 0.3, 1.3],
    ].map(([x, y, z, r], i) => (
      <mesh key={i} position={[x, y, z]}>
        <sphereGeometry args={[r, 24, 16]} />
        <meshStandardMaterial color="#ffffff" roughness={0.9} emissive="#ffffff" emissiveIntensity={0.25} />
      </mesh>
    ))}
  </group>
);

/** 圆滚滚的卡通树 */
const Tree: React.FC<{position: [number, number, number]; scale: number; tint: number}> = ({position, scale, tint}) => {
  const leaf = new THREE.Color('#3fa34d').offsetHSL(tint * 0.04, 0, tint * 0.06).getStyle();
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.8, 0]} castShadow>
        <cylinderGeometry args={[0.18, 0.26, 1.6, 12]} />
        <meshStandardMaterial color="#8b5a2b" roughness={0.8} />
      </mesh>
      <mesh position={[0, 2.2, 0]} castShadow>
        <sphereGeometry args={[1.1, 24, 18]} />
        <meshPhysicalMaterial color={leaf} roughness={0.55} clearcoat={0.3} />
      </mesh>
      <mesh position={[0.55, 1.75, 0.3]} castShadow>
        <sphereGeometry args={[0.75, 20, 14]} />
        <meshPhysicalMaterial color={leaf} roughness={0.55} clearcoat={0.3} />
      </mesh>
      <mesh position={[-0.6, 1.8, -0.1]} castShadow>
        <sphereGeometry args={[0.7, 20, 14]} />
        <meshPhysicalMaterial color={leaf} roughness={0.55} clearcoat={0.3} />
      </mesh>
    </group>
  );
};

/** 看台和观众（观众随帧轻轻跳动） */
const Stands: React.FC<{frame: number; cheer: number}> = ({frame, cheer}) => {
  const crowd = useMemo(() => {
    const rnd = seeded(7);
    const colors = ['#f87171', '#fbbf24', '#60a5fa', '#a78bfa', '#34d399', '#f472b6', '#fb923c'];
    const list: {x: number; row: number; color: string; phase: number}[] = [];
    for (let row = 0; row < 3; row++) {
      for (let x = -13; x <= 9; x += 1.1) {
        if (rnd() < 0.18) continue;
        list.push({x: x + rnd() * 0.3, row, color: colors[Math.floor(rnd() * colors.length)], phase: rnd() * 6});
      }
    }
    return list;
  }, []);
  return (
    <group position={[0, 0, -12.5]}>
      {[0, 1, 2].map((row) => (
        <mesh key={row} position={[-2, 0.35 + row * 0.7, -row * 1.1]} receiveShadow castShadow>
          <boxGeometry args={[26, 0.7 + row * 1.4, 1.1]} />
          <meshStandardMaterial color={row % 2 ? '#e5e7eb' : '#cbd5e1'} roughness={0.7} />
        </mesh>
      ))}
      {crowd.map((p, i) => {
        const hop = Math.max(0, Math.sin(frame * 0.25 + p.phase)) * 0.25 * cheer;
        return (
          <group key={i} position={[p.x, 1.05 + p.row * 1.4 + hop, -p.row * 1.1 + 0.05]}>
            <mesh castShadow>
              <capsuleGeometry args={[0.28, 0.35, 6, 12]} />
              <meshStandardMaterial color={p.color} roughness={0.6} />
            </mesh>
            <mesh position={[0, 0.55, 0]}>
              <sphereGeometry args={[0.22, 14, 10]} />
              <meshStandardMaterial color="#fde2c4" roughness={0.6} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

/** 彩旗：两根杆子之间挂一串三角旗 */
const Bunting: React.FC<{from: [number, number, number]; to: [number, number, number]; frame: number}> = ({from, to, frame}) => {
  const n = 16;
  const colors = ['#ef4444', '#facc15', '#3b82f6', '#22c55e', '#a855f7'];
  const flag = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.32, 0);
    s.lineTo(0.32, 0);
    s.lineTo(0, -0.7);
    s.lineTo(-0.32, 0);
    return new THREE.ShapeGeometry(s);
  }, []);
  return (
    <group>
      {[from, to].map((p, i) => (
        <mesh key={i} position={[p[0], p[1] / 2, p[2]]} castShadow>
          <cylinderGeometry args={[0.08, 0.08, p[1], 8]} />
          <meshStandardMaterial color="#f8fafc" />
        </mesh>
      ))}
      {Array.from({length: n}).map((_, i) => {
        const t = (i + 0.5) / n;
        const sag = Math.sin(t * Math.PI) * 0.9;
        const x = from[0] + (to[0] - from[0]) * t;
        const z = from[2] + (to[2] - from[2]) * t;
        const y = from[1] + (to[1] - from[1]) * t - sag;
        const sway = Math.sin(frame * 0.12 + i) * 0.25;
        return (
          <mesh key={i} geometry={flag} position={[x, y, z]} rotation={[sway, Math.atan2(to[0] - from[0], to[2] - from[2]) - Math.PI / 2, 0]}>
            <meshStandardMaterial color={colors[i % colors.length]} side={THREE.DoubleSide} roughness={0.6} />
          </mesh>
        );
      })}
    </group>
  );
};

/** 跑道本体：红色塑胶跑道、白色分道线、起跑线和终点格子 */
export const Track3D: React.FC<{staggerOpacity?: number; archOpacity?: number}> = ({staggerOpacity = 0, archOpacity = 1}) => {
  const surface = useMemo(() => {
    const Rm = R_IN + LANE;
    const [s0, s1] = fullRange(Rm);
    return stripGeometry(Rm, LANE + 0.25, s0, s1, 0.02, 220);
  }, []);
  const lines = useMemo(
    () =>
      [R_IN, R_IN + LANE, R_OUT].map((R) => {
        const [s0, s1] = fullRange(R);
        return stripGeometry(R, 0.06, s0, s1, 0.045, 220);
      }),
    [],
  );
  // 外道提前的起跑线
  const stagger = useMemo(() => {
    const p = pos3(R2, STAGGER);
    return {x: p.x, z: p.z, rot: Math.atan2(p.nx, p.nz)};
  }, []);
  const checker = useMemo(() => {
    const cells: {x: number; z: number; black: boolean}[] = [];
    const size = 0.3;
    const rows = Math.round((R_OUT - R_IN) / size);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < 2; c++) cells.push({x: X_FIN - size + c * size + size / 2, z: CZ + R_IN + r * size + size / 2, black: (r + c) % 2 === 1});
    }
    return cells;
  }, []);
  return (
    <group>
      {/* 跑道边缘的路肩，带一点厚度 */}
      <mesh geometry={surface} receiveShadow>
        <meshStandardMaterial color={palette.track} roughness={0.85} />
      </mesh>
      {lines.map((g, i) => (
        <mesh key={i} geometry={g}>
          <meshStandardMaterial color={palette.line} roughness={0.5} />
        </mesh>
      ))}
      {/* 起跑线 */}
      <mesh position={[CX, 0.05, CZ - (R_IN + R_OUT) / 2]} receiveShadow>
        <boxGeometry args={[0.18, 0.02, R_OUT - R_IN]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
      <mesh position={[stagger.x, 0.055, stagger.z]} rotation={[0, stagger.rot, 0]}>
        <boxGeometry args={[0.2, 0.02, LANE]} />
        <meshStandardMaterial color={palette.gold} emissive={palette.gold} emissiveIntensity={0.4} transparent opacity={staggerOpacity} />
      </mesh>
      {checker.map((c, i) => (
        <mesh key={i} position={[c.x, 0.05, c.z]}>
          <boxGeometry args={[0.3, 0.02, 0.3]} />
          <meshStandardMaterial color={c.black ? '#1f2937' : '#ffffff'} />
        </mesh>
      ))}
      {/* 终点拱门（俯视时会挡住运动员，可以调透明） */}
      {archOpacity > 0.01 ? (
        <group position={[X_FIN, 0, CZ + (R_IN + R_OUT) / 2]}>
          {[-1, 1].map((side) => (
            <mesh key={side} position={[0, 1.6, side * ((R_OUT - R_IN) / 2 + 0.35)]} castShadow={archOpacity > 0.9}>
              <cylinderGeometry args={[0.12, 0.12, 3.2, 12]} />
              <meshStandardMaterial color="#f8fafc" transparent opacity={archOpacity} />
            </mesh>
          ))}
          <mesh position={[0, 3.2, 0]} castShadow={archOpacity > 0.9}>
            <boxGeometry args={[0.25, 0.55, R_OUT - R_IN + 1]} />
            <meshPhysicalMaterial color={palette.red} roughness={0.4} clearcoat={0.5} transparent opacity={archOpacity} />
          </mesh>
        </group>
      ) : null}
      {/* 起点小旗 */}
      <group position={[CX + 0.2, 0, CZ - R_OUT - 0.5]}>
        <mesh position={[0, 1, 0]} castShadow>
          <cylinderGeometry args={[0.06, 0.06, 2, 8]} />
          <meshStandardMaterial color="#f8fafc" />
        </mesh>
        <mesh position={[0.4, 1.7, 0]}>
          <boxGeometry args={[0.8, 0.5, 0.04]} />
          <meshStandardMaterial color={palette.green} />
        </mesh>
      </group>
    </group>
  );
};

/** 整个运动场：天空、草地、树、看台、彩旗、灯光 */
export const Stadium: React.FC<{
  frame: number;
  cheer?: number;
  staggerOpacity?: number;
  archOpacity?: number;
  children?: React.ReactNode;
}> = ({frame, cheer = 0.4, staggerOpacity = 0, archOpacity = 1, children}) => {
  const trees = useMemo(() => {
    const rnd = seeded(42);
    const list: {p: [number, number, number]; s: number; t: number}[] = [];
    for (let i = 0; i < 46; i++) {
      const a = rnd() * Math.PI * 2;
      const r = 20 + rnd() * 16;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      // 镜头大多从 +z 方向看过来，前面少放树，免得挡住跑道
      if (z > 8 && Math.abs(x) < 20) continue;
      list.push({p: [x, 0, z], s: 1 + rnd() * 0.9, t: rnd() * 2 - 1});
    }
    return list;
  }, []);
  return (
    <>
      <Sky />
      <fog attach="fog" args={[palette.skyBottom, 45, 120]} />
      <hemisphereLight args={['#dff1ff', '#5c9e3c', 1.1]} />
      <directionalLight
        position={[10, 18, 9]}
        intensity={2.6}
        color="#fff4dd"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-22}
        shadow-camera-right={22}
        shadow-camera-top={22}
        shadow-camera-bottom={-22}
        shadow-camera-near={1}
        shadow-camera-far={60}
        shadow-bias={-0.0005}
      />
      <ambientLight intensity={0.25} />
      {/* 草地 */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[120, 64]} />
        <meshStandardMaterial color={palette.grass} roughness={1} />
      </mesh>
      {/* 跑道中间的内场草坪，颜色稍浅，做成条纹 */}
      {Array.from({length: 6}).map((_, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[CX + 0.2 + i * 1.5 + 0.75, 0.01, CZ]} receiveShadow>
          <planeGeometry args={[1.5, (R_IN - 0.2) * 2]} />
          <meshStandardMaterial color={i % 2 ? palette.infield : '#8bd966'} roughness={1} />
        </mesh>
      ))}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[CX, 0.012, CZ]} receiveShadow>
        <circleGeometry args={[R_IN - 0.2, 48, Math.PI / 2, Math.PI]} />
        <meshStandardMaterial color="#8bd966" roughness={1} />
      </mesh>
      {/* 远山 */}
      {[
        [-40, -60, 22, '#7cc26a'],
        [5, -70, 28, '#6db85c'],
        [45, -58, 20, '#86cc72'],
        [-75, -30, 24, '#7cc26a'],
        [75, -25, 22, '#6db85c'],
      ].map(([x, z, r, color], i) => (
        <mesh key={i} position={[x as number, -(r as number) * 0.55, z as number]} scale={[1.4, 1, 1]}>
          <sphereGeometry args={[r as number, 32, 16]} />
          <meshStandardMaterial color={color as string} roughness={1} />
        </mesh>
      ))}
      <Cloud position={[-22 + ((frame * 0.02) % 10), 20, -55]} scale={1.6} />
      <Cloud position={[18 + ((frame * 0.015) % 8), 24, -60]} scale={2} />
      <Cloud position={[-2 + ((frame * 0.018) % 8), 28, -70]} scale={1.4} />
      {trees.map((t, i) => (
        <Tree key={i} position={t.p} scale={t.s} tint={t.t} />
      ))}
      <Stands frame={frame} cheer={cheer} />
      <Bunting from={[-12, 4.5, -9]} to={[9, 4.5, -9]} frame={frame} />
      <Track3D staggerOpacity={staggerOpacity} archOpacity={archOpacity} />
      {children}
    </>
  );
};

/** 沿跑道发光的带子（高亮某一段） */
export const GlowStrip: React.FC<{R: number; s0: number; s1: number; color: string; width?: number; opacity?: number; y?: number}> = ({
  R,
  s0,
  s1,
  color,
  width = 0.5,
  opacity = 1,
  y = 0.08,
}) => {
  const geometry = useMemo(
    () => (s1 - s0 > 0.01 ? stripGeometry(R, width / 2, s0, s1, y, Math.max(8, Math.round((s1 - s0) * 6))) : null),
    [R, s0, s1, width, y],
  );
  if (!geometry || opacity <= 0) return null;
  return (
    <mesh geometry={geometry}>
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.9} transparent opacity={opacity} toneMapped={false} />
    </mesh>
  );
};

export {X_END};
