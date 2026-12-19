// ===== キャラの ひとこと（セリフ） =====
// キャラ（FORMS のキー）ごとに、きもちべつの セリフを ならべる。この なかから ランダムに 1つ しゃべる
//   normal: ふつうの とき  sad: ステータスが ひくい とき（こまりがお）  sleep: ねている とき（ねごと）
//   ない きもちは normal を つかう。キャラごと ない（または から）なら しゃべらない
//   バニラ版は ../index.html の TALK（りょうほう そろえる）
import { FORMS } from "./constants.js";
import { isSad } from "./logic.js";

export const TALK = {
  baby: {
    normal: ["ばぶー！", "あぅ あぅ", "きゃっきゃっ", "まんま…？", "ぷにー"],
    sad:    ["ふぇ…ふぇぇ…", "あぅぅ…", "まんま…まんま…"],
    sleep:  ["すぴー…", "むにゃ…"],
  },
  childG: {
    normal: ["きょうも げんき いっぱい！", "みみ ぱたぱた〜♪", "いっしょに あそぼ！", "だいすき！", "おいもの においが する〜", "ねえねえ、きいて きいて！"],
    sad:    ["ちょっと げんき でない…", "かまって ほしいな…", "みみが しょんぼり…"],
    sleep:  ["むにゃむにゃ…おいも…", "すやすや…", "えへへ…"],
  },
  childB: {
    normal: ["べ、べつに さみしく ないし！", "…なに？", "とげとげ、かっこいいでしょ", "ふんっ", "ちょっとだけ なら あそんでも いいよ"],
    sad:    ["…どうせ ぼくなんて", "ほっといてよ…", "とげが ちくちく する…"],
    sleep:  ["…ぐぅ", "むにゃ…ひとりに しないで…"],
  },
  adultS: {
    normal: ["そらを とぶ ゆめを みたよ", "きらきら〜✨", "きみの おかげで ここまで これた！", "いつか いっしょに そらへ いこうね", "つばさの ちょうし、ばっちり！"],
    sad:    ["つばさが おもたい…", "きらきらが へっちゃう…"],
    sleep:  ["そらの うえ…むにゃ…", "すぴー…✨"],
  },
  adultG: {
    normal: ["もこもこ、さわって いいよ", "ぽかぽか するね〜", "のんびり いこう", "きょうも いい ひだね", "はっぱ、のびた かな？"],
    sad:    ["もこもこが しぼんじゃう…", "ちょっと さむいなぁ…"],
    sleep:  ["もこ…もこ…", "ぐっすり…"],
  },
  adultB: {
    normal: ["よるは いいね…", "くっくっく…", "やみの ちからが…なんちゃって", "ほんとは もっと かまって ほしい", "…ひま"],
    sad:    ["…さみしい", "だれも いない…", "やみが ふかく なる…"],
    sleep:  ["よる…すき…", "…zzz"],
  },
};
export const TALK_MIN_STAGE = 2;  // この だんかい から しゃべる（1=ベビー 2=こども 3=おとな）
export const TALK_EVERY = 20;     // なにも しなくても しゃべる かんかく（秒）
export const TALK_SHOW_MS = 3000; // ふきだしを だしておく じかん（ミリ秒）

export const canTalk = (s) =>
  !s.dead && !s.end && s.form !== "egg" && FORMS[s.form].stage >= TALK_MIN_STAGE;

// いまの じょうたいで しゃべる セリフを ランダムに えらぶ（しゃべれないなら null）。last と おなじ セリフは つづけない
export function pickLine(s, last = "") {
  if (!canTalk(s)) return null;
  const t = TALK[s.form] || {};
  const mood = s.sleeping ? "sleep" : isSad(s) ? "sad" : "normal";
  const lines = (t[mood]?.length ? t[mood] : t.normal) || [];
  if (!lines.length) return null;
  let line = lines[Math.floor(Math.random() * lines.length)];
  if (line === last && lines.length > 1) line = lines[(lines.indexOf(line) + 1) % lines.length];
  return line;
}
