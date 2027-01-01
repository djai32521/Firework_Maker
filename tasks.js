// tasks.js — 등마다의 부탁, 처음 값, 판정. 판정은 모두 sky.js의 셈으로 한다.
import { BLOOM, SOUND, burst, heartOf, heardAt, delay, boatAt, picture, spanOf, width, facing, turnGap, bearing, far } from "./sky.js";
import { starsOf, rings, SHAPES } from "./shapes.js";

export const EYE = [0, 4, 0], HERE = { eye: EYE, yaw: 0 };
export const KNOB = { lean: { min: -20, max: 20, step: 2 }, fuse: { min: 1, max: 6, step: 0.25 }, at: { min: 0, max: 7, step: 0.25 }, turn: { min: 0, max: 345, step: 15, loop: true }, roll: { min: 0, max: 330, step: 30, loop: true }, dist: { min: 300, max: 500, step: 50 } };
export const RING = 12, NEAR = 0.13, FULL = 0.85, THIN = 0.2, POINT = 16; // 고리 반지름(m), 북소리와의 차이(초), 제 모습, 한 줄, 방향 오차(도)
const line = (...b) => b.map(([dist, x, fuse, shape, color, beat]) => ({ dist, x, fuse, shape, color, beat }));

export const TASKS = [
  { id: "spot", knobs: () => ["lean", "fuse"], start: [0, 1], nights: [
    { x: -20, z: 430, ring: [14, 128], shape: "ball", color: "yellow" }, { x: 60, z: 470, ring: [-5, 150], shape: "star", color: "orange" }, { x: -20, z: 400, ring: [-62, 139], shape: "flower", color: "pink" }, { x: 30, z: 450, ring: [70, 112], shape: "ball", color: "blue" }] },
  { id: "count", pick: true, opts: [340, 510, 680, 850, 1020, 1190, 1360, 1530], nights: [
    { dist: 680, size: 52, shape: "ball", color: "orange", fuse: 3 }, { dist: 1020, size: 88, shape: "heart", color: "red", fuse: 3.5 }, { dist: 850, size: 44, shape: "ring", color: "blue", fuse: 3 }, { dist: 340, size: 30, shape: "star", color: "yellow", fuse: 2.5 }, { dist: 1360, size: 95, shape: "ball", color: "violet", fuse: 4 }, { dist: 510, size: 30, shape: "flower", color: "pink", fuse: 3 }, { dist: 1190, size: 60, shape: "ball", color: "green", fuse: 3.5 }, { dist: 1530, size: 110, shape: "saturn", color: "orange", fuse: 4 }] },
  { id: "wind", knobs: () => ["lean", "fuse"], nights: [
    { x: 0, z: 430, wind: 11, ring: [0, 150], shape: "ball", color: "green", start: [0, 2.25] }, { x: 20, z: 450, wind: -12, ring: [-15, 140], shape: "flower", color: "pink", start: [-12, 2] }, { x: -50, z: 420, wind: 9, ring: [30, 158], shape: "star", color: "yellow", start: [18, 3.25] }, { x: 55, z: 460, wind: -10, ring: [40, 124], shape: "ball", color: "violet", start: [-6, 1.5] }] },
  { id: "box", pick: true, opts: [0, 1, 2, 3, 4, 5], nights: [
    { put: "rings:red:blue", opts: [["swap"], [], ["thick"], ["lone"], ["same"], ["side", 75]] },
    { put: "moon:yellow", roll: 180, opts: [[], ["undo"], ["up"], ["down"], ["full"], ["side", 75]] },
    { put: "heart:red", turn: 70, opts: [["undo"], ["roll", 180], ["roll", 90], ["full"], [], ["side", 30]] },
    { put: "arrow:green", roll: 90, opts: [["undo"], ["roll", 180], [], ["roll", 270], ["full"], ["side", 80]] },
    { put: "rings:yellow:violet", turn: 70, opts: [["undo"], ["swap"], ["lone"], ["same"], ["thick"], []] },
    { put: "smile:yellow", roll: 180, opts: [["roll", 90], ["roll", 270], ["undo"], [], ["full"], ["side", 75]] }] },
  { id: "drum", knobs: (d) => d.boats.map(() => "at"), nights: [
    { boats: line([680, 0, 2, "ball", "orange", 6]), start: [0] }, { boats: line([510, -70, 2, "ball", "red", 7], [1020, 150, 2.5, "ball", "blue", 7]), start: [2, 2] }, { boats: line([850, -150, 2.5, "star", "yellow", 7], [340, 0, 1.5, "star", "orange", 8], [1190, 230, 3, "star", "red", 9]), start: [1, 1, 1] }, { boats: line([1020, -170, 3, "flower", "pink", 8], [680, 10, 2, "flower", "violet", 8], [425, 90, 1.5, "flower", "blue", 8]), start: [3, 3, 3] }] },
  { id: "seats", knobs: () => ["turn"], nights: [
    { x: 0, z: 440, b: [-370, 10, 130], shape: "ring", color: "blue", want: ["full", "full"], start: [90] }, { x: 20, z: 430, b: [-430, 10, 330], shape: "moon", color: "orange", want: ["left", "thin"], start: [75] }, { x: -10, z: 440, b: [330, 10, 60], shape: "moon", color: "yellow", want: ["right", "right"], start: [90] }, { x: 0, z: 400, b: [-330, 10, 730], shape: "moon", color: "pink", want: ["right", "left"], start: [90] }] },
  { id: "pond", knobs: () => ["dist", "fuse", "roll"], nights: [
    { shape: "heart", color: "red", axis: [0, 1], want: 90, pond: [0.2, 0.5], start: [300, 3, 0] }, { shape: "moon", color: "yellow", axis: [1, 0], want: 90, pond: [0.24, 0.55], start: [400, 2, 90] }, { shape: "arrow", color: "green", axis: [1, 0], want: 30, pond: [0.17, 0.43], start: [350, 3, 30] }, { shape: "smile", color: "yellow", axis: [0, 1], want: 90, pond: [0.28, 0.62], start: [500, 2, 0] }] },
  { id: "show" },
];
export const taskOf = (id) => TASKS.find((t) => t.id === id);
export const startOf = (T, d) => (T.pick ? null : (d.start ?? T.start).slice());

/** 상자 과제: 담은 모양, 그리고 보기마다의 그림 */
const putOf = (s) => { const [k, a, b] = s.split(":"); return k === "rings" ? rings(a, b) : starsOf(k, a); };
function altered(d, [k, v]) {
  const stars = putOf(d.put), base = { stars, turn: d.turn ?? 0, roll: d.roll ?? 0 };
  if (!k) return base; if (k === "undo") return { ...base, turn: 0, roll: 0 }; if (k === "up") return { ...base, roll: 90 }; if (k === "down") return { ...base, roll: 270 }; if (k === "roll") return { ...base, turn: 0, roll: v }; if (k === "side") return { ...base, turn: v, roll: d.roll ?? 0 };
  if (k === "swap") { const [, a, b] = d.put.split(":"); return { ...base, stars: rings(b, a) }; } if (k === "thick") { const [, a, b] = d.put.split(":"); return { ...base, turn: 0, stars: rings(a, b, 0.78, 16) }; } if (k === "lone") return { ...base, turn: 0, stars: starsOf("ring", d.put.split(":")[2]) }; if (k === "same") { const [, , b] = d.put.split(":"); return { ...base, turn: 0, stars: rings(b, b) }; }
  if (k === "full") return { ...base, turn: 0, roll: 0, stars: starsOf("ball", d.put.split(":")[1]) };
}
export const boxShot = (d, opt = []) => ({ x: 0, z: 420, lean: 0, fuse: 3, at: 0, size: 62, ...altered(d, opt) });

/** 지금 값으로 쏘는 발들 */
export function shots(T, d, x) {
  if (T.id === "count") { const s = { x: 0, lean: 0, fuse: d.fuse, at: 0.6, size: d.size, stars: starsOf(d.shape, d.color) }; return [{ ...s, z: boatAt(d.dist, s, EYE) }]; }
  if (T.id === "box") return [boxShot(d)];
  if (T.id === "drum") return d.boats.map((b, i) => { const s = { x: b.x, lean: 0, fuse: b.fuse, at: x?.[i] ?? 0, size: 40 + b.dist * 0.03, stars: starsOf(b.shape, b.color) }; return { ...s, z: boatAt(b.dist, s, EYE) }; });
  const s = { x: d.x ?? 0, z: d.z, lean: 0, fuse: 3, at: 0.4, size: 45, wind: d.wind ?? 0, stars: starsOf(d.shape, d.color) };
  if (T.id === "spot" || T.id === "wind") return [{ ...s, lean: x[0], fuse: x[1] }];
  if (T.id === "seats") return [{ ...s, size: 60, turn: x[0] }];
  return [{ ...s, z: x[0], fuse: x[1], roll: x[2] }];
}
/** 다리 쪽 자리는 배를 바라본다 */
export const seatB = (d) => ({ eye: d.b, yaw: bearing(d.b, d) });
const look = (P, s, want) => { const w = width(P, s.stars), f = want === "right" || want === "left" ? facing(P, s.stars, [1, 0]) : 0; return { w, side: f > 90 && f < 270 ? "left" : "right", ok: want === "thin" ? w <= THIN : w >= FULL && (want === "full" || (f > 90 && f < 270 ? "left" : "right") === want) }; };

/** 판정. 사실(facts)은 설명과 귀띔이 그대로 쓴다 */
export function judge(T, d, x) {
  if (T.id === "count") { const s = shots(T, d)[0], sec = delay(EYE, burst(s).p); return { ok: x === d.dist, sec, dist: sec * SOUND, picked: x }; }
  if (T.id === "box") { const good = d.opts.findIndex((o) => !o.length); return { ok: x === good, good, picked: x, why: d.opts[x] }; }
  const S = shots(T, d, x);
  if (T.id === "drum") { const gap = S.map((s, i) => heardAt(s, EYE) - d.boats[i].beat); return { ok: gap.every((g) => Math.abs(g) <= NEAR), gap, sound: S.map((s) => delay(EYE, burst(s).p)) }; }
  const s = S[0];
  if (T.id === "spot" || T.id === "wind") { const c = heartOf(s), dx = c[0] - d.ring[0], dy = c[1] - d.ring[1], calm = heartOf({ ...s, wind: 0 }); return { ok: Math.hypot(dx, dy) <= RING, dx, dy, push: c[0] - calm[0] }; }
  if (T.id === "seats") { const v = [HERE, seatB(d)].map((c, i) => look(picture(s, c), s, d.want[i])); return { ok: v.every((q) => q.ok), v }; }
  const P = picture(s, HERE, { water: true }), b = spanOf(P), deg = facing(P, s.stars, d.axis), [near, deep] = [-b.y0, -b.y1]; // 물속 그림의 먼 물가 쪽(작은 값)과 앞 물가 쪽(큰 값)
  const over = Math.max(0, near - d.pond[1]), under = Math.max(0, d.pond[0] - deep); return { ok: !over && !under && turnGap(deg, d.want) <= POINT, over, under, deg, off: turnGap(deg, d.want), fit: !over && !under, h: near - deep };
}
/** 그 과제에서 놓을 수 있는 모든 값 */
export function* every(T, d) { if (T.pick) { yield* T.opts; return; } const K = T.knobs(d).map((k) => { const q = KNOB[k], n = Math.round((q.max - q.min) / q.step) + 1; return Array.from({ length: n }, (_, i) => q.min + i * q.step); }); function* go(i, a) { if (i === K.length) { yield a; return; } for (const v of K[i]) yield* go(i + 1, [...a, v]); } yield* go(0, []); }
/** 여유가 가장 큰 답 하나(귀띔에 쓴다) */
export function best(T, d) {
  if (T.id === "count") return d.dist; if (T.id === "box") return d.opts.findIndex((o) => !o.length);
  if (T.id === "drum") return d.boats.map((b, i) => { const s = shots(T, d, d.boats.map(() => 0))[i], t = b.beat - heardAt(s, EYE); return Math.round(t / KNOB.at.step) * KNOB.at.step; });
  let top = null; for (const x of every(T, d)) { const j = judge(T, d, x); if (!j.ok) continue; const v = T.id === "seats" ? -Math.max(...j.v.map((q, i) => (d.want[i] === "thin" ? q.w : 1 - q.w))) : T.id === "pond" ? -Math.abs((d.pond[0] + d.pond[1]) / 2 - spanMid(T, d, x)) - 0.004 * x[1] : -Math.hypot(j.dx, j.dy); if (!top || v > top.v + 1e-9) top = { v, x }; } return top?.x;
}
const spanMid = (T, d, x) => { const b = spanOf(picture(shots(T, d, x)[0], HERE, { water: true })); return -(b.y0 + b.y1) / 2; };
export { SHAPES, BLOOM, far };
