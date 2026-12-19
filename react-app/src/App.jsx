import { useCallback, useState } from "react";
import { FORMS, STAGE_NAMES } from "./game/constants.js";
import { isSad } from "./game/logic.js";
import { useGame } from "./hooks/useGame.js";
import { useFitScale } from "./hooks/useFitScale.js";
import Pet from "./components/Pet.jsx";
import StatusBars from "./components/StatusBars.jsx";
import { EvolutionDialog, PlayGame, ResultDialog } from "./components/Overlays.jsx";
import TitleScreen from "./components/TitleScreen.jsx";
import DexPage from "./components/DexPage.jsx";

const DIRT_POS = [[40, 220], [250, 230], [70, 150]];

export default function App() {
  const [started, setStarted] = useState(false); // タイトル画面をぬけたか
  const [dexOpen, setDexOpen] = useState(false); // ずかんページ（タイトルからも開ける）。開いているあいだは時間を止める
  const [modal, setModal] = useState(null); // "play" | null
  const { state, message, bubble, effects, anim, evolution, actions } = useGame({ started, paused: !started || dexOpen, quiet: modal !== null });
  const closeDex = useCallback(() => setDexOpen(false), []);
  const [deviceRef, scale] = useFitScale(16, 24 + 60); // 24px = 下のコピーライト、60px = さつまいもの上下の先っぽ（はみ出し分）

  const form = FORMS[state.form];
  const isEgg = state.form === "egg";
  const over = state.dead || !!state.end; // 育成おわり（たびだち / ゲームオーバー）
  const disabled = state.sleeping || isEgg || over;
  const dirtCount = state.clean < 30 ? 3 : state.clean < 60 ? 1 : 0;

  const startPlay = () => { if (actions.canPlay()) setModal("play"); };
  const reset = () => { actions.reset(); setModal(null); };

  // 表示するオーバーレイ（優先度順）
  let overlay = null;
  if (over) overlay = null; // けっかは 全画面の ResultDialog で出す
  else if (evolution) overlay = <EvolutionDialog {...evolution} onClose={actions.closeEvolution} />;
  else if (modal === "play") overlay = <PlayGame onFinish={(w) => { actions.finishPlay(w); setModal(null); }} />;

  return (
    <>
    {!started && <TitleScreen state={state} onStart={() => setStarted(true)} onDex={() => setDexOpen(true)} />}
    {dexOpen && <DexPage seen={state.seen} history={state.history} current={over ? null : state.form} onClose={closeDex} />}
    {started && over && <ResultDialog state={state} onReset={reset} />}
    <footer className="copyright">© OimoNana　ver {__APP_VERSION__}</footer>
    <div className="device" ref={deviceRef} style={{ transform: `scale(${scale})` }}>
      <div className="title">おいもっち</div>
      <div className={`screen ${state.sleeping ? "night" : ""}`}>
        <StatusBars state={state} />
        <div className="info">
          {form.name}（{STAGE_NAMES[form.stage]}） {Math.floor(state.age / 60)}分{state.age % 60}秒
        </div>

        {DIRT_POS.slice(0, dirtCount).map(([x, y], i) => (
          <div key={i} className="dirt" style={{ left: x, top: y }}>💩</div>
        ))}
        {state.sleeping && <div className="zzz">💤</div>}

        <Pet form={state.form} sleeping={state.sleeping} sad={isSad(state)} anim={anim} onClick={actions.tapPet} />
        {bubble && <div key={bubble.id} className="bubble">{bubble.text}</div>}

        {effects.map((e) => (
          <div key={e.id} className="fx" style={{ left: e.left, top: 120 }}>{e.emoji}</div>
        ))}
        <div className="msg">{message}</div>
        {overlay}
      </div>

      <div className="buttons">
        <button disabled={disabled} onClick={actions.feed}>🍙<span>ごはん</span></button>
        <button disabled={disabled} onClick={startPlay}>⚽<span>あそぶ</span></button>
        <button disabled={disabled} onClick={actions.bath}>🛁<span>おふろ</span></button>
        <button disabled={isEgg || over} onClick={actions.toggleSleep}>
          {state.sleeping ? <>☀️<span>おきる</span></> : <>🌙<span>ねる</span></>}
        </button>
      </div>
      <div className="sub">
        <button onClick={() => setDexOpen(true)}>📖 ずかん</button>
        <button onClick={() => { if (confirm("おいもから そだてなおす？")) reset(); }}>🍠 そだてなおす</button>
        {/* タイトルに戻る。進捗は保存し、タイトル中は時間が止まる */}
        <button onClick={() => { actions.save(); setStarted(false); }}>🏠 タイトル</button>
      </div>
    </div>
    </>
  );
}
