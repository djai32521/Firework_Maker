// show.js — 마지막 1분. 한 발 = { at 쏘는 때(초), boat 배 번호, shape, color, fuse }
import { burst, heardAt } from "./sky.js";
import { SHAPE_IDS, COLORS, starsOf } from "./shapes.js";
import { EYE } from "./tasks.js";
export const LONG = 60, BEAT = 0.5, MAX = 24, NEED = 8, KINDS = 3, CROWD = 3, TOL = 0.13; // 길이(초), 한 박, 많아야, 적어도, 모양 수, 1초에 터질 수 있는 수
export const BOATS = [[-205, 520], [-100, 400], [0, 470], [105, 390], [210, 540]], FUSES = [1.5, 2, 2.5, 3, 3.5, 4];
export const SIZE = { ball: 52, ring: 44, heart: 46, moon: 44, star: 46, flower: 48, smile: 44, saturn: 54 };
export const shotOf = (e) => ({ x: BOATS[e.boat][0], z: BOATS[e.boat][1], lean: 0, fuse: e.fuse, at: e.at, size: SIZE[e.shape], wind: 0, turn: 0, roll: 0, stars: starsOf(e.shape, e.color) });
export const boom = (e) => heardAt(shotOf(e), EYE);
export const offBeat = (e) => { const t = boom(e); return t - Math.round(t / BEAT) * BEAT; };
export const valid = (e) => e && Number.isInteger(e.boat) && e.boat >= 0 && e.boat < BOATS.length && SHAPE_IDS.includes(e.shape) && COLORS.includes(e.color) && FUSES.includes(e.fuse) && typeof e.at === "number" && e.at >= 0 && e.at * 4 === Math.round(e.at * 4) && boom(e) <= LONG;
/** 가장 많이 몰린 1초 동안 터지는 수 */
export const busiest = (L) => { const t = L.map((e) => e.at + e.fuse).sort((a, b) => a - b); let m = 0; for (let i = 0, j = 0; i < t.length; i++) { while (t[i] - t[j] >= 1) j++; m = Math.max(m, i - j + 1); } return m; };
/** 새로 싣는 한 발. 박자에는 일부러 맞추지 않는다(맞추는 것은 설계사의 일) */
export function fresh(list, c) {
  const n = list.length, CS = ["red", "yellow", "blue", "pink", "green", "orange", "violet"]; let e = { at: c ? c.at + 2 : 1, boat: c ? (c.boat + 2) % 5 : 2, shape: SHAPE_IDS[n % 8], color: CS[(n * 2) % 7], fuse: 2.5 };
  const bad = () => !valid(e) || busiest([...list, e]) > CROWD || Math.abs(offBeat(e)) <= TOL || list.some((q) => q.at === e.at && q.boat === e.boat);
  for (let k = 0; k < 240 && bad(); k++) e = { ...e, at: (e.at + 0.25) % 54 }; return e;
}
/** 펑 소리가 가장 가까운 박자에 떨어지게 쏘는 때를 옮긴다 */
export function onBeat(e) { let b = null; for (let k = -2; k <= 2; k++) { const q = { ...e, at: e.at + k * 0.25 }; if (q.at < 0 || boom(q) > LONG) continue; const v = Math.abs(offBeat(q)) + Math.abs(k) * 1e-4; if (!b || v < b.v) b = { v, q }; } return b?.q ?? e; }
export function checkShow(L) {
  const beat = L.filter((e) => Math.abs(offBeat(e)) <= TOL).length, kinds = new Set(L.map((e) => e.shape)).size, late = L.filter((e) => boom(e) > LONG).length, busy = busiest(L);
  return { n: L.length, beat, kinds, late, busy, ok: L.length >= NEED && kinds >= KINDS && beat === L.length && !late && busy <= CROWD && L.every(valid) };
}
/** 준비해 둔 공연(예시). 쏘는 때는 모두 박자에 맞춘다 */
const mk = (rows) => rows.map(([at, boat, shape, color, fuse]) => onBeat({ at, boat, shape, color, fuse }));
export const SAMPLES = [
  { name: ["강물 위의 편지", "A letter on the river"], list: mk([[2, 2, "ball", "yellow", 3], [7, 1, "flower", "pink", 2.5], [9.5, 3, "flower", "violet", 2.5], [14, 0, "ring", "blue", 3], [16, 4, "ring", "green", 3], [21, 2, "heart", "red", 3], [26, 1, "star", "orange", 2], [28, 3, "star", "yellow", 2], [33, 2, "moon", "yellow", 3.5], [38, 0, "ball", "blue", 3], [39, 4, "ball", "violet", 3], [44, 2, "saturn", "orange", 3.5], [48, 1, "flower", "pink", 3], [49.5, 3, "flower", "red", 3], [52, 0, "ball", "yellow", 2.5], [53, 4, "ball", "orange", 2.5], [54, 2, "heart", "pink", 3]]) },
  { name: ["개구리 합창단", "The frog choir"], list: mk([[1, 1, "ring", "green", 2], [3.5, 3, "ring", "green", 2], [6, 2, "smile", "green", 3], [11, 0, "ball", "blue", 2.5], [12.5, 4, "ball", "blue", 2.5], [17, 1, "flower", "yellow", 2], [20, 3, "flower", "orange", 2], [25, 2, "moon", "yellow", 3.5], [31, 0, "star", "violet", 3], [33, 4, "star", "pink", 3], [39, 2, "smile", "yellow", 3.5], [45, 1, "ball", "green", 2.5], [46.5, 3, "ball", "blue", 2.5], [52, 2, "ball", "green", 3.5]]) },
  { name: ["별을 세는 밤", "A night for counting stars"], list: mk([[3, 2, "star", "yellow", 3], [9, 0, "star", "blue", 3], [12, 4, "star", "blue", 3], [18, 1, "ball", "violet", 2.5], [21, 3, "ball", "violet", 2.5], [27, 2, "saturn", "orange", 4], [34, 0, "moon", "yellow", 3], [40, 1, "star", "pink", 2], [42, 3, "star", "orange", 2], [47, 4, "ball", "blue", 3], [51, 2, "star", "yellow", 3.5]]) },
];
