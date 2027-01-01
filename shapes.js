// shapes.js — 별 상자에 별을 담은 모양. 자리는 반지름 1 안, 색은 이름뿐이다.
const TAU = Math.PI * 2;
/** 촘촘한 선을 같은 간격 n개로 */
function even(path, n, closed = true) {
  const P = closed ? [...path, path[0]] : path, L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const out = []; for (let k = 0, i = 1; k < n; k++) { const d = (L.at(-1) * k) / (closed ? n : n - 1); while (i < L.length - 1 && L[i] < d) i++; const q = (d - L[i - 1]) / (L[i] - L[i - 1] || 1); out.push([P[i - 1][0] + (P[i][0] - P[i - 1][0]) * q, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * q, 0]); } return out;
}
const curve = (f, a = 0, b = TAU, m = 240) => Array.from({ length: m }, (_, i) => f(a + ((b - a) * i) / m)), arc = (x, y, r, a, b, m = 60) => Array.from({ length: m + 1 }, (_, i) => { const t = a + ((b - a) * i) / m; return [x + r * Math.cos(t), y + r * Math.sin(t)]; });
const ball = (n, r = 1) => Array.from({ length: n }, (_, i) => { const y = 1 - (2 * (i + 0.5)) / n, q = Math.sqrt(1 - y * y), a = i * 2.39996; return [r * q * Math.cos(a), r * y, r * q * Math.sin(a)]; }), ring = (n, r = 1) => even(curve((t) => [r * Math.cos(t), r * Math.sin(t)]), n);
const paint = (P, c) => P.map((p) => [p, c]);
const TIP = (55 * Math.PI) / 180, IN = Math.hypot(Math.cos(TIP) - 0.75, Math.sin(TIP)), A2 = Math.atan2(Math.sin(TIP), Math.cos(TIP) - 0.75);
const starry = Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? 0.46 : 1, a = Math.PI / 2 + (i * TAU) / 10; return [r * Math.cos(a), r * Math.sin(a)]; });
/** 모양마다 [자리, 색]의 목록. 색을 주면 그 색 하나로 */
export const SHAPES = {
  ball: (c = "yellow") => paint(ball(46), c),
  ring: (c = "blue") => paint(ring(24), c),
  heart: (c = "red") => paint(even(curve((t) => [(16 * Math.sin(t) ** 3) / 16.5, (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t) + 2.5) / 16.5]), 28), c),
  moon: (c = "yellow") => paint(even([...arc(0, 0, 1, TIP, TAU - TIP), ...arc(0.75, 0, IN, TAU - A2, A2).slice(1, -1)], 26), c),
  star: (c = "orange") => paint(even(starry, 30), c),
  flower: (c = "pink") => paint(even(curve((t) => { const r = 0.66 + 0.34 * Math.cos(5 * t - Math.PI / 2); return [r * Math.cos(t), r * Math.sin(t)]; }), 32), c),
  smile: (c = "yellow") => [...paint(ring(22), c), ...[[-0.36, 0.3, 0], [0.36, 0.3, 0]].map((p) => [p, "white"]), ...paint(even(arc(0, -0.02, 0.55, Math.PI * 1.15, Math.PI * 1.85), 7, false), "red")],
  arrow: (c = "green") => paint([...even([[-1, 0], [0.9, 0]], 9, false), ...even([[0.45, 0.5], [1, 0], [0.45, -0.5]], 9, false)], c),
  saturn: (c = "orange") => [...paint(ball(20, 0.48), c), ...ring(24).map(([x, y]) => [[x, y * 0.26 + x * 0.22, y * 0.95], "blue"])],
};
export const SHAPE_IDS = ["ball", "ring", "heart", "moon", "star", "flower", "smile", "saturn"], COLORS = ["red", "orange", "yellow", "green", "blue", "violet", "pink"];
const MEMO = new Map();
export const starsOf = (id, c) => { const k = id + (c ?? ""); if (!MEMO.has(k)) MEMO.set(k, SHAPES[id](c)); return MEMO.get(k); };
/** 안쪽 고리와 바깥 고리에 다른 색 */
export const rings = (inner, outer, r = 0.45, n = 10, m = 22) => [...paint(ring(n, r), inner), ...paint(ring(m), outer)];
