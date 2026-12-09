// ゲームロジック（React に依存しない純粋関数）
import { EVOLVE_AT, FORMS, HISTORY_MAX, SHARE_URL, STORAGE_KEY } from "./constants.js";

export const clamp = (v) => Math.max(0, Math.min(100, v));

//   route: そだてた ルート [{ form, age, score }]（進化ごとに追加）
//   lifeSum / lifeN: 一生ぶんの お世話スコア（進化でリセットしない）
//   end: null | "tabidachi"（たびだち） | "dead"（ゲームオーバー）
//   history: これまでの きろく（seen と同じくリセット後も引き継ぐ）
export function createInitialState(seen = ["egg"], history = []) {
  return {
    form: "egg", age: 0,
    hunger: 80, happy: 80, clean: 80, energy: 80,
    sleeping: false, careSum: 0, careN: 0, dead: false, seen,
    route: [{ form: "egg", age: 0, score: null }], lifeSum: 0, lifeN: 0, end: null, history,
  };
}

export function loadState() {
  try {
    const d = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (d && d.form && FORMS[d.form]) {
      const s = { ...createInitialState(), ...d };
      // ルート記録より前のセーブデータ：わかる範囲でルートを作る（おとなの場合、こども期は不明）
      if (!d.route) {
        s.route = ["egg", "baby", d.form]
          .filter((k, i, a) => FORMS[k].stage <= FORMS[d.form].stage && a.indexOf(k) === i)
          .map((form) => ({ form, age: null, score: null }));
      }
      if (d.end === undefined) s.end = d.dead ? "dead" : null;
      return s;
    }
  } catch (e) { /* 無視 */ }
  return createInitialState();
}

export function saveState(s) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(s)); } catch (e) { /* 無視 */ }
}

export const careScore = (s) => (s.careN ? s.careSum / s.careN : 50);

export const isSad = (s) =>
  !s.sleeping && Math.min(s.hunger, s.happy, s.clean, s.energy) < 25;

// 進化先を返す（進化しないなら null）
export function nextForm(s) {
  const avg = careScore(s);
  const stage = FORMS[s.form].stage;
  if (s.form === "egg" && s.age >= EVOLVE_AT.egg) return "baby";
  if (s.form === "baby" && s.age >= EVOLVE_AT.baby) return avg >= 60 ? "childG" : "childB";
  if (stage === 2 && s.age >= EVOLVE_AT.child) {
    if (avg >= 75 && s.form === "childG") return "adultS";
    return avg >= 55 ? "adultG" : "adultB";
  }
  return null;
}

export const lifeScore = (s) => (s.lifeN ? Math.round(s.lifeSum / s.lifeN) : null); // 一生ぶんの お世話スコア
export const fmtAge = (a) => `${Math.floor(a / 60)}分${a % 60}秒`;

function applyEvolution(s) {
  if (FORMS[s.form].stage === 3 && s.age >= EVOLVE_AT.tabidachi) return finish(s, "tabidachi");
  const to = nextForm(s);
  if (!to) return s;
  const resetCare = FORMS[to].stage <= 2; // こども期までは進化ごとにスコアをリセット
  const score = s.form === "egg" ? null : Math.round(careScore(s)); // 進化を きめた ときの お世話スコア
  return {
    ...s,
    form: to,
    seen: s.seen.includes(to) ? s.seen : [...s.seen, to],
    route: [...s.route, { form: to, age: s.age, score }],
    ...(resetCare ? { careSum: 0, careN: 0 } : {}),
  };
}

// 育成おわり（たびだち / ゲームオーバー）。ルートを「これまでの きろく」に のこす
function finish(s, end) {
  const entry = { route: s.route.map((r) => r.form), end, age: s.age, score: lifeScore(s), at: Date.now() };
  return { ...s, end, dead: s.dead || end === "dead", sleeping: false, history: [entry, ...s.history].slice(0, HISTORY_MAX) };
}

// X の とうこう画面の URL（文章と ゲームの URL を入れておく。API キーは いらない）
export function shareUrl(s) {
  const names = s.route.map((r) => FORMS[r.form].name).join(" → ");
  const last = FORMS[s.form].name;
  const text = `🍠 おいもっち そだて きろく\n${names}\n` +
    (s.end === "tabidachi" ? `${last} が たびだったよ！` : `${last} と おわかれ…`) +
    `\n⏱ ${fmtAge(s.age)}　💗 おせわスコア ${lifeScore(s) ?? "-"}\n#おいもっち`;
  return `https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(SHARE_URL)}`;
}

// 1 秒ぶんの時間経過
export function tick(s) {
  if (s.dead || s.end) return s;
  let n = { ...s, age: s.age + 1 };
  if (n.form !== "egg") {
    if (n.sleeping) {
      n.energy = clamp(n.energy + 2);
      n.hunger = clamp(n.hunger - 0.3);
      if (n.energy >= 100) n.sleeping = false;
    } else {
      n.hunger = clamp(n.hunger - 0.6);
      n.happy = clamp(n.happy - 0.5);
      n.clean = clamp(n.clean - 0.4);
      n.energy = clamp(n.energy - 0.35);
      if (n.clean < 30) n.happy = clamp(n.happy - 0.3);
    }
    const care = (n.hunger + n.happy + n.clean + n.energy) / 4;
    n.careSum += care; n.careN += 1;
    n.lifeSum += care; n.lifeN += 1;
    if (n.hunger <= 0 && n.happy <= 0) return finish(n, "dead");
  }
  return applyEvolution(n);
}

export const feed = (s) => ({
  ...s,
  hunger: clamp(s.hunger + 30),
  energy: clamp(s.energy + 5),
  clean: clamp(s.clean - 5),
});

export const bath = (s) => ({ ...s, clean: 100, happy: clamp(s.happy + 5) });

export const toggleSleep = (s) => ({ ...s, sleeping: !s.sleeping });

// あそぶの結果を反映（wins: 0〜3）
export const playResult = (s, wins) => ({
  ...s,
  happy: clamp(s.happy + 10 + wins * 10),
  energy: clamp(s.energy - 15),
  hunger: clamp(s.hunger - 10),
});

// 15 秒ごとのつぶやき
export function hintMessage(s) {
  if (s.hunger < 25) return "おなかすいた…🍙";
  if (s.clean < 25) return "からだがかゆい…🛁";
  if (s.energy < 20) return "ねむい…🌙";
  if (s.happy < 25) return "たいくつ…⚽";
  return null;
}
