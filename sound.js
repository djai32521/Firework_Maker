// sound.js — 축제 소리. 모두 코드로 만든다. 펑도 부드러운 북처럼 천천히 커지고, 소리 없이도 모두 할 수 있다.
import { S } from "./store.js";
export const tone = (ac, out, t, f, d, g, type = "sine", f2 = 0, a = 0.014) => { const o = ac.createOscillator(), e = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); e.gain.setValueAtTime(0.0001, t); e.gain.linearRampToValueAtTime(g, t + Math.min(a, d / 3)); e.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(e).connect(out); o.start(t); o.stop(t + d + 0.03); };
const noises = new WeakMap();
export const hiss = (ac, out, t, f, q, d, g, { f2 = 0, a = 0.03, type = "bandpass" } = {}) => { let b = noises.get(ac); if (!b) { b = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const x = b.getChannelData(0); let s = 11; for (let i = 0; i < x.length; i++) { s = (s * 48271) % 2147483647; x[i] = s / 1073741823.5 - 1; } noises.set(ac, b); } const n = ac.createBufferSource(), k = ac.createBiquadFilter(), e = ac.createGain(); n.buffer = b; n.loop = true; k.type = type; k.frequency.setValueAtTime(f, t); if (f2) k.frequency.exponentialRampToValueAtTime(f2, t + d); k.Q.value = q; e.gain.setValueAtTime(0.0001, t); e.gain.linearRampToValueAtTime(g, t + Math.min(a, d / 2)); e.gain.exponentialRampToValueAtTime(0.0001, t + d); n.connect(k).connect(e).connect(out); n.start(t, (t * 3.7) % 0.9); n.stop(t + d + 0.03); };
/** 펑. 멀수록 작고 낮다. 0.05초에 걸쳐 커진다 */
export const V = {
  boom: (c, o, t, d = 400) => { const g = Math.min(0.5, 0.5 * Math.sqrt(340 / Math.max(340, d))); tone(c, o, t, 92, 0.95, g, "sine", 44, 0.05); tone(c, o, t, 138, 0.4, g * 0.35, "triangle", 70, 0.05); hiss(c, o, t, 420, 0.5, 0.8, g * 0.4, { f2: 130, a: 0.05, type: "lowpass" }); },
  lift: (c, o, t) => { hiss(c, o, t, 500, 1.1, 1.1, 0.05, { f2: 1500, a: 0.3 }); tone(c, o, t, 150, 0.2, 0.08, "sine", 90, 0.03); },
  drum: (c, o, t, k = 1) => { tone(c, o, t, 150 + 40 * k, 0.22, 0.13 + 0.12 * k, "triangle", 88 + 18 * k); hiss(c, o, t, 900, 1, 0.05, 0.04 + 0.04 * k); },
  wood: (c, o, t) => { tone(c, o, t, 880, 0.07, 0.07, "triangle", 760); },
  paper: (c, o, t, k = 0) => { tone(c, o, t, 480 + k * 26, 0.08, 0.06, "triangle", 400 + k * 22); },
  no: (c, o, t) => { tone(c, o, t, 262, 0.18, 0.06, "triangle"); tone(c, o, t + 0.17, 220, 0.3, 0.055, "triangle"); },
  lit: (c, o, t) => [392, 494, 587, 784].forEach((f, i) => { tone(c, o, t + i * 0.13, f, 0.6, 0.075, "triangle"); tone(c, o, t + i * 0.13, f * 2, 0.3, 0.018); }),
};
/** 1분 가락(직접 지음, 솔 장조). 한 박 0.5초. from초부터 이어서 낸다 */
const ROOT = [43, 48, 50, 43, 40, 48, 50, 43], TUNE = [[67, 0, 71, 74], [72, 0, 76, 72], [74, 72, 69, 66], [67, 0, 0, 0], [71, 0, 67, 71], [72, 76, 79, 0], [78, 76, 74, 69], [71, 0, 67, 0]];
export const melody = (len = 60) => { const N = []; for (let b = 0; b < Math.round(len / 0.5); b++) { const bar = Math.floor(b / 4), i = bar % 8, q = b % 4, part = Math.floor(bar / 8), t = b * 0.5; if (q === 0 || q === 2) N.push(["drum", t, q === 0 ? 0.55 : 0.15]); if (q === 0) N.push(["low", t, ROOT[i]]); const m = TUNE[i][q]; if (m && bar < 29) { N.push(["bell", t, m]); if (part % 2 && q === 1) N.push(["bell", t + 0.25, m + 12]); } if (bar < 29 && q === 2) N.push(["bell", t, ROOT[i] + 24]); } N.push(["low", len - 0.5, 43], ["bell", len - 0.5, 67], ["bell", len - 0.5, 71], ["bell", len - 0.5, 74]); return N; };
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
export const notes = { drum: (c, o, t, k) => V.drum(c, o, t, k * 0.8), low: (c, o, t, m) => tone(c, o, t, hz(m), 0.9, 0.1, "triangle"), bell: (c, o, t, m) => { tone(c, o, t, hz(m), 0.55, 0.055, "triangle"); tone(c, o, t, hz(m) * 3, 0.16, 0.01); } };
let ac = null, out = null, bus = null;
export const volume = () => { if (out) out.gain.setTargetAtTime(S.mute ? 0 : S.vol, ac.currentTime, 0.04); };
export const wake = () => { if (ac) { ac.resume?.(); return; } const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = new A(); out = ac.createGain(); out.gain.value = S.mute ? 0 : S.vol; const lim = ac.createDynamicsCompressor(); lim.threshold.value = -14; lim.ratio.value = 12; out.connect(lim).connect(ac.destination); };
export const play = (k, ...a) => { if (ac && !S.mute && ac.state === "running") V[k](ac, out, ac.currentTime + 0.01, ...a); };
/** 쏠 때 그 뒤의 소리를 한꺼번에 예약한다. list = [[이름, 초, ...값]] */
export const plan = (list, from = 0) => { hush(); if (!ac || ac.state !== "running") return; bus = ac.createGain(); bus.connect(out); const t0 = ac.currentTime + 0.02 - from; for (const [k, t, ...a] of list) if (t >= from) (V[k] ?? notes[k])(ac, bus, t0 + t, ...a); };
export const hush = () => { if (!bus) return; const b = bus; bus = null; b.gain.setTargetAtTime(0, ac.currentTime, 0.05); setTimeout(() => b.disconnect(), 400); };
