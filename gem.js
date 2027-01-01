// gem.js — 공연 제안. 키가 있고 단추를 눌렀을 때만 Gemini를 부른다. 보내는 것은 축제 이름과 분위기 한 줄뿐이다.
// 받은 순서는 그대로 믿지 않고 show.js의 셈(소리가 오는 때, 박자, 몰림)을 통과한 발만 싣는다.
import { S, L, t } from "./store.js";
import { SHAPE_IDS, COLORS } from "./shapes.js";
import { FUSES, BOATS, CROWD, TOL, BEAT, LONG, boom, offBeat, busiest, valid, SAMPLES } from "./show.js";
export const clean = (x, n) => [...String(x ?? "").replace(/<\/?[a-z][^<>]*>/gi, "").replace(/[*_#`<>{}]/g, "").replace(/\s+/g, " ").trim()].slice(0, n).join("");
/** 제안 한 줄 { boom 박자 번호(반 초마다 하나), boat 1~5, shape, color, fuse } → 쏘는 때를 셈해 검사한다 */
export function sift(rows) {
  const list = []; for (const r of Array.isArray(rows) ? rows.slice(0, 40) : []) { const e = { at: 0, boat: Number(r?.boat) - 1, shape: r?.shape, color: r?.color, fuse: Number(r?.fuse) }; if (!valid(e)) continue; const want = Number(r?.boom) * BEAT; e.at = Math.round((want - boom(e)) * 4) / 4; if (!Number.isFinite(e.at) || !valid(e) || Math.abs(offBeat(e)) > TOL || boom(e) > LONG || list.length >= 24 || busiest([...list, e]) > CROWD || list.some((q) => q.at === e.at && q.boat === e.boat)) continue; list.push(e); }
  return { list: list.sort((a, b) => a.at - b.at), asked: Array.isArray(rows) ? rows.length : 0 };
}
let turn = 0;
export const sample = () => { const s = SAMPLES[turn++ % SAMPLES.length]; return { title: s.name[L()], list: s.list.map((e) => ({ ...e })), asked: s.list.length, ex: true }; };
export async function ask(name, mood) {
  const en = L(), body = {
    contents: [{ role: "user", parts: [{ text: `Plan a 60-second toy fireworks show for a game. Festival name: "${clean(name, 30)}". Mood: "${clean(mood, 60)}". The music has 120 beats, one every half second (beat 0 to 119). For each shell give: "boom" = the beat number at which its boom is heard (14 to 119), "boat" = 1 to ${BOATS.length} from left to right, "shape", "color", "fuse" seconds. Use 10 to 18 shells, at least 3 different shapes, spread over the minute, never more than 3 shells within 2 beats, and let the arrangement follow the mood. "title" is a short show title in ${en ? "English" : "Korean"}, no real festival, city, company or person names.` }] }],
    generationConfig: { temperature: 0.8, responseMimeType: "application/json", responseSchema: { type: "OBJECT", properties: { title: { type: "STRING" }, shells: { type: "ARRAY", items: { type: "OBJECT", properties: { boom: { type: "INTEGER" }, boat: { type: "INTEGER" }, shape: { type: "STRING", enum: SHAPE_IDS }, color: { type: "STRING", enum: COLORS }, fuse: { type: "NUMBER" } }, required: ["boom", "boat", "shape", "color", "fuse"] } } }, required: ["title", "shells"] } },
  };
  body.contents[0].parts[0].text += ` Allowed fuse values: ${FUSES.join(", ")}.`;
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(S.model)}:generateContent`, { method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": S.key }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(t("gFail", { e: clean(j.error?.message || r.statusText, 120) }));
  let o = {}; try { o = JSON.parse((j.candidates?.[0]?.content?.parts ?? []).map((p) => p.text ?? "").join("")); } catch {}
  const s = sift(o.shells); if (s.list.length < 8) throw new Error(t("gBad")); return { title: clean(o.title, 24) || t("sDef"), ...s, ex: false };
}
