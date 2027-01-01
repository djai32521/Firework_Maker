// store.js — 설정과 기록. 이 브라우저에만 남는다.
import { T, fill } from "./i18n.js";
const PRE = "fireworks.", Q = new URLSearchParams(location.search);
export const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(PRE + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(PRE + k, JSON.stringify(v)); return true; } catch { return false; } },
  clear() { try { for (const k of ["lit", "nights", "show", "saves"]) localStorage.removeItem(PRE + k); } catch {} },
};
const less = matchMedia("(prefers-reduced-motion:reduce)").matches;
export const S = {
  lang: (Q.get("lang") || store.get("lang", "ko")) === "en" ? "en" : "ko", vol: store.get("vol", 0.35), mute: store.get("mute", false),
  dim: store.get("dim", null) ?? less, calm: store.get("calm", null) ?? less, key: store.get("key", ""), model: store.get("model", "gemini-4-neon"),
};
export const set = (k, v) => { S[k] = v; store.set(k, v); };
export const L = () => (S.lang === "en" ? 1 : 0);
export const t = (k, v) => fill((T[k] ?? [k, k])[L()], v);
