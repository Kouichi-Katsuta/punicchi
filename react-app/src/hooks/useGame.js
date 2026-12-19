import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import * as L from "../game/logic.js";
import { pickLine, TALK_EVERY, TALK_SHOW_MS } from "../game/talk.js";

function reducer(state, action) {
  switch (action.type) {
    case "TICK":         return L.tick(state);
    case "FEED":         return L.feed(state);
    case "BATH":         return L.bath(state);
    case "TOGGLE_SLEEP": return L.toggleSleep(state);
    case "PLAY_RESULT":  return L.playResult(state, action.wins);
    case "RESET":        return L.createInitialState(state.seen, state.history);
    default:             return state;
  }
}

// ゲーム状態と UI 演出（メッセージ・エフェクト・アニメ）をまとめて管理するフック
// started: タイトル画面をぬけてゲーム中か（あいさつに使う）  paused: 時間を止めるか
// quiet: キャラに しゃべらせない（あそぶ など オーバーレイを だしている とき）
export function useGame({ started = true, paused = false, quiet = false } = {}) {
  const [state, dispatch] = useReducer(reducer, undefined, L.loadState);
  const [message, setMessage] = useState("");
  const [effects, setEffects] = useState([]);   // { id, emoji, left }
  const [anim, setAnim] = useState(null);       // "jump" | "shake" | null
  const [evolution, setEvolution] = useState(null); // { from, to }

  const [bubble, setBubble] = useState(null);   // { id, text } キャラの ひとこと

  const msgTimer = useRef();
  const animTimer = useRef();
  const bubbleTimer = useRef();
  const lastLine = useRef("");
  const prev = useRef(state);
  const quietRef = useRef(quiet);
  quietRef.current = quiet || !!evolution;

  // キャラの ひとこと（ふきだし）。しゃべったら true
  const talk = useCallback((s) => {
    if (quietRef.current) return false;
    const text = pickLine(s, lastLine.current);
    if (!text) return false;
    lastLine.current = text;
    setBubble({ id: Math.random(), text });
    clearTimeout(bubbleTimer.current);
    bubbleTimer.current = setTimeout(() => setBubble(null), TALK_SHOW_MS);
    return true;
  }, []);

  const say = useCallback((text) => {
    setMessage(text);
    clearTimeout(msgTimer.current);
    msgTimer.current = setTimeout(() => setMessage(""), 2500);
  }, []);

  const fx = useCallback((emoji) => {
    const id = Math.random().toString(36).slice(2);
    setEffects((e) => [...e, { id, emoji, left: 110 + Math.random() * 60 }]);
    setTimeout(() => setEffects((e) => e.filter((x) => x.id !== id)), 1500);
  }, []);

  const animate = useCallback((name) => {
    setAnim(null);
    requestAnimationFrame(() => setAnim(name));
    clearTimeout(animTimer.current);
    animTimer.current = setTimeout(() => setAnim(null), 1300);
  }, []);

  // ゲーム開始時（タイトル画面をぬけたとき）のあいさつ。ずかんを閉じたときは言わない
  useEffect(() => {
    if (!started) return;
    say(state.form === "egg" ? "おいもから なにか うまれそう…" : "おかえり！");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [started]);

  // 1 秒ごとの時間経過（タイトル画面・ずかんのあいだは止める）
  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => dispatch({ type: "TICK" }), 1000);
    return () => clearInterval(id);
  }, [paused]);

  // 状態変化に応じた演出と保存
  useEffect(() => {
    const p = prev.current;
    if (p.form !== state.form && state.age > 0 && p.age > 0) {
      setEvolution({ from: p.form, to: state.form });
    }
    if (p.sleeping && !state.sleeping && state.energy >= 100) say("よくねた！おはよう！");
    if (state.age !== p.age && state.age % 15 === 0 && !state.sleeping && state.form !== "egg") {
      const hint = L.hintMessage(state);
      if (hint) say(hint);
    }
    if (state.age !== p.age && state.age % TALK_EVERY === 0) talk(state); // なにも しなくても ときどき しゃべる
    if (state.age % 5 === 0 || state.age === p.age || p.form !== state.form || p.end !== state.end) L.saveState(state);
    prev.current = state;
  }, [state, say, talk]);

  const actions = {
    feed() {
      if (state.hunger >= 95) { say("もうおなかいっぱい…"); animate("shake"); return; }
      dispatch({ type: "FEED" }); fx("🍙"); animate("jump"); say("もぐもぐ… おいしい！");
    },
    bath() {
      dispatch({ type: "BATH" }); fx("🫧"); setTimeout(() => fx("🫧"), 300);
      animate("jump"); say("さっぱり〜♪");
    },
    toggleSleep() {
      const willSleep = !state.sleeping;
      dispatch({ type: "TOGGLE_SLEEP" });
      say(willSleep ? "おやすみなさい…" : state.energy < 60 ? "まだねむい…" : "おはよう！");
    },
    canPlay() {
      if (state.energy < 15) { say("つかれてあそべない…"); animate("shake"); return false; }
      return true;
    },
    finishPlay(wins) {
      dispatch({ type: "PLAY_RESULT", wins }); fx("🎵"); animate("jump");
    },
    reset() {
      dispatch({ type: "RESET" }); setEvolution(null); say("あたらしい おいもだ！");
    },
    // キャラを タッチ／クリック したとき（ねている ときは ねごと）
    tapPet() {
      if (talk(state) && !state.sleeping) animate("jump");
    },
    closeEvolution: () => setEvolution(null),
    save: () => L.saveState(state), // タイトルに戻るときなどに、いまの進捗を保存する
  };

  return { state, message, bubble, effects, anim, evolution, actions };
}
