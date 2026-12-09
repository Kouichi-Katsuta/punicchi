import { Fragment, useEffect, useState } from "react";
import { FORMS, QUIZ } from "../game/constants.js";
import { fmtAge, lifeScore, shareUrl } from "../game/logic.js";
import Pet from "./Pet.jsx";

function Overlay({ children }) {
  return <div className="overlay">{children}</div>;
}

// あそぶ：○×クイズ（3 もん）
export function PlayGame({ onFinish }) {
  const [questions] = useState(() => [...QUIZ].sort(() => Math.random() - 0.5).slice(0, 3));
  const [round, setRound] = useState(0);
  const [wins, setWins] = useState(0);
  const [result, setResult] = useState(null); // { hit }

  useEffect(() => {
    if (!result) return;
    const id = setTimeout(() => { setResult(null); setRound((r) => r + 1); }, 1500);
    return () => clearTimeout(id);
  }, [result]);

  const answer = (a) => {
    const hit = a === questions[round][1];
    if (hit) setWins((w) => w + 1);
    setResult({ hit });
  };

  if (result) {
    const [, ans, note] = questions[round];
    return (
      <Overlay>
        <div style={{ fontSize: 18 }}>{result.hit ? "せいかい！🎉" : "ざんねん…"}</div>
        <div style={{ fontSize: 36 }}>{ans ? "⭕" : "❌"}</div>
        <div>{note}</div>
      </Overlay>
    );
  }
  if (round >= 3) {
    return (
      <Overlay>
        <div style={{ fontSize: 18 }}>{wins}/3 せいかい！</div>
        <div>きげん +{10 + wins * 10}</div>
        <button className="pill" onClick={() => onFinish(wins)}>OK</button>
      </Overlay>
    );
  }
  return (
    <Overlay>
      <div>○×クイズ（{round + 1}/3）</div>
      <div style={{ fontSize: 17, fontWeight: "bold" }}>{questions[round][0]}</div>
      <div className="row">
        <button className="pill big" onClick={() => answer(true)}>⭕</button>
        <button className="pill big" onClick={() => answer(false)}>❌</button>
      </div>
    </Overlay>
  );
}

export function EvolutionDialog({ from, to, onClose }) {
  return (
    <Overlay>
      <div style={{ fontSize: 24 }}>✨</div>
      <div>{FORMS[from].name} は</div>
      <Pet form={to} size={70} className="static" />
      <div style={{ fontSize: 20, fontWeight: "bold" }}>{FORMS[to].name}</div>
      <div>にしんかした！</div>
      <button className="pill" onClick={onClose}>OK</button>
    </Overlay>
  );
}

// 育成おわり（たびだち / ゲームオーバー）の けっか。そだてた ルートと X シェア
// 本体（.device）は縮小されるので、ずかん詳細と同じ全画面のシート（.dex-detail / .dex-sheet）で出す
export function ResultDialog({ state, onReset }) {
  const name = FORMS[state.form].name;
  const score = lifeScore(state);
  return (
    <div className="dex-detail">
      <div className="dex-sheet">
        {state.end === "tabidachi" ? (
          <>
            <div className="res-emoji">🌈</div>
            <div className="dex-big">たびだち</div>
            <p className="dex-desc">{name} は りっぱに そだって<br />あたらしい せかいへ たびだって いった！</p>
          </>
        ) : (
          <>
            <div className="res-emoji">👼</div>
            <div className="dex-big">おわかれ</div>
            <p className="dex-desc">{name} は<br />おそらへ たびだって しまった…</p>
          </>
        )}
        <div className="dex-label">そだてた ルート</div>
        <div className="res-route">
          {state.route.map((r, i) => (
            <Fragment key={i}>
              {i > 0 && <span className="dex-arrow">▶</span>}
              <div className="dex-mini" style={{ "--c": FORMS[r.form].color }}>
                <Pet form={r.form} size={44} anim="still" className="static" />
                <span>{FORMS[r.form].name}</span>
              </div>
            </Fragment>
          ))}
        </div>
        <div className="res-stats">
          <div>⏱ そだてた じかん<b>{fmtAge(state.age)}</b></div>
          <div>💗 おせわ スコア<b>{score ?? "-"}</b></div>
        </div>
        <button className="res-share" onClick={() => window.open(shareUrl(state), "_blank", "noopener")}>𝕏 で シェア</button>
        <button className="res-again" onClick={onReset}>🍠 あたらしく そだてる</button>
      </div>
    </div>
  );
}
