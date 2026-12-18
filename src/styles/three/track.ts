import * as THREE from 'three';

/*
 * 3D 跑道几何（世界单位，1 单位约 1 米的示意比例，不是真实比例）。
 * 俯视时：左边一个半圆弯道，起点在弯道顶端，下方（+z 方向）是直道，终点在右边。
 */
export const CX = -3;
export const CZ = 0;
export const R_IN = 4;
export const LANE = 1.5;
/** 内道（小猪）、外道（小河马）跑的线 */
export const R1 = R_IN + LANE / 2;
export const R2 = R_IN + LANE * 1.5;
export const R_OUT = R_IN + LANE * 2;
/** 终点线和跑道尽头的 x */
export const X_FIN = 6;
export const X_END = 6.9;
/** 起点后面多画的一小段直道 */
export const STUB = 1.6;
export const STRAIGHT = X_FIN - CX;
/** 外道提前量：π × 跑道宽 */
export const STAGGER = Math.PI * LANE;
export const total = (R: number) => Math.PI * R + STRAIGHT;

export type TrackPoint = {
  x: number;
  z: number;
  /** 指向跑道外侧的法线 */
  nx: number;
  nz: number;
  /** 前进方向 */
  dx: number;
  dz: number;
};

/** 半径 R 的跑道线上，距起点 s 的位置 */
export const pos3 = (R: number, s: number): TrackPoint => {
  if (s < 0) return {x: CX - s, z: CZ - R, nx: 0, nz: -1, dx: -1, dz: 0};
  if (s <= Math.PI * R) {
    const th = -Math.PI / 2 - s / R;
    const c = Math.cos(th);
    const sn = Math.sin(th);
    return {x: CX + R * c, z: CZ + R * sn, nx: c, nz: sn, dx: sn, dz: -c};
  }
  return {x: CX + (s - Math.PI * R), z: CZ + R, nx: 0, nz: 1, dx: 1, dz: 0};
};

/** 角色朝向前进方向时的 rotation.y（角色本身面朝 +z） */
export const heading = (p: TrackPoint) => Math.atan2(p.dx, p.dz);

/** 沿半径 R 的线，从 s0 到 s1 铺一条宽 2×halfW 的带子 */
export const stripGeometry = (R: number, halfW: number, s0: number, s1: number, y = 0, steps = 160) => {
  const positions: number[] = [];
  const uvs: number[] = [];
  const index: number[] = [];
  const n = Math.max(2, steps);
  for (let i = 0; i <= n; i++) {
    const s = s0 + ((s1 - s0) * i) / n;
    const p = pos3(R, s);
    positions.push(p.x - p.nx * halfW, y, p.z - p.nz * halfW, p.x + p.nx * halfW, y, p.z + p.nz * halfW);
    uvs.push(i / n, 0, i / n, 1);
    if (i < n) {
      const a = i * 2;
      index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  g.setIndex(index);
  g.computeVertexNormals();
  // 三角形绕序朝下时法线反了，统一改成朝上
  const nor = g.getAttribute('normal') as THREE.BufferAttribute;
  for (let i = 0; i < nor.count; i++) nor.setXYZ(i, 0, 1, 0);
  return g;
};

/** 跑道某条线的完整长度范围（含起点后的一小段和终点后的一小段） */
export const fullRange = (R: number): [number, number] => [-STUB, Math.PI * R + (X_END - CX)];

/** 简单的确定性随机数（同一个种子每次结果一样） */
export const seeded = (seed: number) => {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
};

export type CamState = {pos: [number, number, number]; target: [number, number, number]; fov: number};

/** 把世界坐标投影到 1080×1920 画面上的像素位置（用来在 3D 物体旁边放文字） */
export const project = (p: [number, number, number], cam: CamState, width = 1080, height = 1920) => {
  const camera = new THREE.PerspectiveCamera(cam.fov, width / height, 0.1, 400);
  camera.position.set(...cam.pos);
  camera.lookAt(...cam.target);
  camera.updateMatrixWorld();
  camera.updateProjectionMatrix();
  const v = new THREE.Vector3(...p).project(camera);
  return {x: ((v.x + 1) / 2) * width, y: ((1 - v.y) / 2) * height};
};

/** 在几个镜头机位之间按帧平滑过渡 */
export const camAt = (frame: number, keys: {f: number; cam: CamState}[]): CamState => {
  if (frame <= keys[0].f) return keys[0].cam;
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i];
    const b = keys[i + 1];
    if (frame <= b.f) {
      const t = (frame - a.f) / Math.max(1, b.f - a.f);
      const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      const mix = (u: number, v: number) => u + (v - u) * e;
      return {
        pos: [mix(a.cam.pos[0], b.cam.pos[0]), mix(a.cam.pos[1], b.cam.pos[1]), mix(a.cam.pos[2], b.cam.pos[2])],
        target: [mix(a.cam.target[0], b.cam.target[0]), mix(a.cam.target[1], b.cam.target[1]), mix(a.cam.target[2], b.cam.target[2])],
        fov: mix(a.cam.fov, b.cam.fov),
      };
    }
  }
  return keys[keys.length - 1].cam;
};
