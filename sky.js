// sky.js — 이 놀이의 셈. 하늘 그림, 들리는 때, 물에 비친 모습, 판정, 귀띔, 설명이 모두 여기서 나온다.
// 놀이용으로 단순하게 줄인 계산이다: 공기 저항은 빠르기에 비례, 바람은 어디서나 같음, 소리는 늘 1초에 340m.
// 좌표(m): x 오른쪽, y 위, z 강 건너 쪽. 보는 사람은 보통 (0, 4, 0)에서 z 쪽을 본다.
export const G = 9.8, SOUND = 340;
export const LIFT = 80, DRAG = 0.15;         // 쏘아 올린 빠르기(m/s), 올라가는 동안의 저항(1/s)
export const STAR_DRAG = 1.3;                // 터진 별의 저항. 빠르게 퍼지다 곧 느려진다
export const BLOOM = 2, LIFE = 3.2;          // 활짝 핀 때, 별이 사그라드는 때(터진 뒤 초)
const RAD = Math.PI / 180;

/** 중력·바람·저항 속에서 t초 뒤의 자리와 빠르기. 식으로 바로 구하므로 언제 물어도 같은 답이다 */
export function glide(p, v, wind, k, t) {
  if (k < 1e-9) return { p: [p[0] + v[0] * t, p[1] + v[1] * t - (G * t * t) / 2, p[2] + v[2] * t], v: [v[0], v[1] - G * t, v[2]] };
  const e = Math.exp(-k * t), s = (1 - e) / k, u = [wind, -G / k, 0];
  return { p: p.map((q, i) => q + u[i] * t + (v[i] - u[i]) * s), v: v.map((q, i) => u[i] + (q - u[i]) * e) };
}

/** 한 발 = { x, z 배의 자리, lean 기울기(도, 오른쪽 +), fuse 심지(초), at 쏘는 때, wind, size 퍼진 반지름(m), turn 좌우로 돌림, roll 그림을 시계 반대로 돌림, stars } */
export const rise = (s, t) => glide([s.x, 0, s.z], [LIFT * Math.sin((s.lean ?? 0) * RAD), LIFT * Math.cos((s.lean ?? 0) * RAD), 0], s.wind ?? 0, s.drag ?? DRAG, t);
export const burst = (s) => rise(s, s.fuse);

/** 상자 속 자리(반지름 1 안)를 쏘는 쪽으로 돌린다 */
export function aim([x, y, z], turn = 0, roll = 0) {
  const a = roll * RAD, b = turn * RAD, X = x * Math.cos(a) - y * Math.sin(a), Y = x * Math.sin(a) + y * Math.cos(a);
  return [X * Math.cos(b) + z * Math.sin(b), Y, -X * Math.sin(b) + z * Math.cos(b)];
}
/** 터지고 q초 뒤 별 하나의 자리. 상자 가운데에서 멀리 담은 별일수록 빠르게 나간다 */
export function starAt(s, B, spot, q) {
  const u = aim(spot, s.turn, s.roll), k = (s.size ?? 45) * STAR_DRAG;
  return glide(B.p, B.v.map((v, i) => v + u[i] * k), s.wind ?? 0, STAR_DRAG, q).p;
}
/** 불꽃 한가운데 */
export const heartOf = (s, q = BLOOM, B = burst(s)) => glide(B.p, B.v, s.wind ?? 0, STAR_DRAG, q).p;

export const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
/** 빛은 바로 보이고 소리는 늦게 온다 */
export const delay = (eye, p) => far(eye, p) / SOUND;
export const heardAt = (s, eye) => (s.at ?? 0) + s.fuse + delay(eye, burst(s).p);

/** 보는 자리 = { eye:[x,y,z], yaw 보는 방향(도) }. 멀수록 작게 보인다: [오른쪽, 위, 깊이] */
export function see(cam, p) {
  const a = (cam.yaw ?? 0) * RAD, dx = p[0] - cam.eye[0], dz = p[2] - cam.eye[2], d = dx * Math.sin(a) + dz * Math.cos(a);
  return [(dx * Math.cos(a) - dz * Math.sin(a)) / d, (p[1] - cam.eye[1]) / d, d];
}
/** 물에 비친 모습은 물 아래 거꾸로 선 것과 같은 자리에 보인다 */
export const mirror = ([x, y, z]) => [x, -y, z];
/** 배에서 본 방향이 아니라, 자리에서 배를 본 방향(도) */
export const bearing = (eye, s) => Math.atan2(s.x - eye[0], s.z - eye[2]) / RAD;
/** 불꽃까지의 거리가 꼭 D가 되는 배의 z */
export function boatAt(D, s, eye) { const b = burst({ ...s, z: 0 }).p; return eye[2] + Math.sqrt(D * D - (b[0] - eye[0]) ** 2 - (b[1] - eye[1]) ** 2); }

/** 활짝 핀 그림을 보는 자리에서 본 점들 */
export function picture(s, cam, { q = BLOOM, water = false } = {}) { const B = burst(s); return s.stars.map(([u, c]) => { const p = starAt(s, B, u, q), [X, Y] = see(cam, water ? mirror(p) : p); return [X, Y, c]; }); }
export const spanOf = (P) => { const x = P.map((p) => p[0]), y = P.map((p) => p[1]); return { x0: Math.min(...x), x1: Math.max(...x), y0: Math.min(...y), y1: Math.max(...y) }; };
/** 본디 그림에 견준 폭. 1이면 제 폭, 0이면 한 줄 */
export function width(P, stars) { const a = spanOf(P), b = spanOf(stars.map(([u]) => u)); return (a.x1 - a.x0) / (a.y1 - a.y0) / ((b.x1 - b.x0) / (b.y1 - b.y0)); }
/** 본디 그림에서 몇 도 돌아가 보이나(시계 반대가 +), 뒤집혀 보이면 flip */
export function tilt(P, stars) {
  const mid = (A) => [A.reduce((s, p) => s + p[0], 0) / A.length, A.reduce((s, p) => s + p[1], 0) / A.length], A = stars.map(([u]) => u), a = mid(A), b = mid(P); let best = null;
  for (const m of [1, -1]) { let c = 0, s = 0; A.forEach((u, i) => { const x = (u[0] - a[0]) * m, y = u[1] - a[1], X = P[i][0] - b[0], Y = P[i][1] - b[1]; c += x * X + y * Y; s += x * Y - y * X; }); const r = Math.hypot(c, s); if (!best || r > best.r + 1e-12) best = { r, deg: Math.atan2(s, c) / RAD, flip: m < 0 }; }
  return best;
}
/** 그림의 어느 쪽(axis)이 지금 어디를 보나(도, 오른쪽 0, 위 90) */
export function facing(P, stars, axis) { const t = tilt(P, stars), x = axis[0] * (t.flip ? -1 : 1), y = axis[1]; return ((Math.atan2(y, x) / RAD + t.deg) % 360 + 360) % 360; }
export const turnGap = (a, b) => Math.abs(((a - b + 540) % 360) - 180);
