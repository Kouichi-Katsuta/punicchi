import { Fragment, useEffect, useState } from "react";
import { FORMS } from "../game/constants.js";
import { fmtAge } from "../game/logic.js";
import Pet from "./Pet.jsx";

// ずかん：全画面のページ。タイトル画面・ゲーム中のどちらからも開ける
// カードをタップすると詳細（せつめい・ひょうじょう・しんか・ヒント）を出す
const KEYS = Object.keys(FORMS);
const STAGE_LABEL = ["🍠 おいも", "🍼 ベビー", "🌱 こども", "⭐ おとな"];
const MOODS = [["normal", "にこにこ"], ["sad", "しょんぼり"], ["sleep", "すやすや"]];
const dexNo = (k) => "No." + String(KEYS.indexOf(k) + 1).padStart(2, "0");

// ずかん用の止まったキャラ。見ていない形態はシルエット（CSS の .unseen）
function Mini({ form, size, mood = "normal" }) {
  return <Pet form={form} size={size} sad={mood === "sad"} sleeping={mood === "sleep"} anim="still" className="static" />;
}

// history: これまでの きろく（たびだち / おわかれ した こ の ルート）
export default function DexPage({ seen, history = [], current, onClose }) {
  const [sel, setSel] = useState(null);
  const isSeen = (k) => seen.includes(k);
  const n = KEYS.filter(isSeen).length;

  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      if (sel) setSel(null); else onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [sel, onClose]);

  return (
    <>
      <div className="dex-page">
        <div className="dex-wrap">
          <div className="dex-head">
            <button className="dex-back" onClick={onClose}>← もどる</button>
            <h2>📖 ずかん</h2>
            <span className="dex-count">{n} / {KEYS.length}</span>
          </div>
          <div className="dex-progress"><i style={{ width: `${(n / KEYS.length) * 100}%` }} /></div>
          <p className="dex-lead">カードを タップすると くわしく みられるよ</p>

          {STAGE_LABEL.map((label, st) => (
            <section className="dex-sec" key={st}>
              <h3>{label}</h3>
              <div className="dex-cards">
                {KEYS.filter((k) => FORMS[k].stage === st).map((k) => (
                  <button key={k} className={`dex-card ${isSeen(k) ? "" : "unseen"}`}
                    style={{ "--c": FORMS[k].color }} onClick={() => setSel(k)}>
                    {current === k && <span className="dex-now">いまの こ</span>}
                    <span className="dex-no">{dexNo(k)}</span>
                    <Mini form={k} size={72} />
                    <span className="dex-name">{isSeen(k) ? FORMS[k].name : "？？？"}</span>
                  </button>
                ))}
              </div>
            </section>
          ))}
          {history.length > 0 && (
            <section className="dex-sec">
              <h3>📜 これまでの きろく</h3>
              {history.map((h) => (
                <div className="dex-hist" key={h.at}>
                  <div className="dex-hist-head">
                    {h.end === "tabidachi" ? "🌈 たびだち" : "👼 おわかれ"}
                    <span>{new Date(h.at).toLocaleDateString("ja-JP")}</span>
                  </div>
                  <div className="dex-hist-route">
                    {h.route.map((k, i) => (
                      <Fragment key={i}>
                        {i > 0 && <span className="dex-arrow">▶</span>}
                        <Mini form={k} size={40} />
                      </Fragment>
                    ))}
                  </div>
                  <div className="dex-hist-foot">
                    {FORMS[h.route.at(-1)].name}・{fmtAge(h.age)}・おせわスコア {h.score ?? "-"}
                  </div>
                </div>
              ))}
            </section>
          )}
          {n === KEYS.length && <div className="dex-complete">🎉 ずかん コンプリート！ 🎉</div>}
        </div>
      </div>

      {sel && <DexDetail k={sel} isSeen={isSeen} onSelect={setSel} onClose={() => setSel(null)} />}
    </>
  );
}

function DexDetail({ k, isSeen, onSelect, onClose }) {
  const f = FORMS[k];
  const seen = isSeen(k);
  const prev = KEYS.filter((p) => FORMS[p].next.includes(k));

  const mini = (x, cur = false) => (
    <button key={x} className={`dex-mini ${isSeen(x) ? "" : "unseen"} ${cur ? "cur" : ""}`}
      style={{ "--c": FORMS[x].color }} onClick={cur ? undefined : () => onSelect(x)}>
      <Mini form={x} size={40} />
      <span>{isSeen(x) ? FORMS[x].name : "？？？"}</span>
    </button>
  );

  return (
    <div className="dex-detail" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="dex-sheet" key={k}>
        <button className="dex-close" aria-label="とじる" onClick={onClose}>✕</button>
        <div className={`dex-hero ${seen ? "" : "unseen"}`} style={{ "--c": seen ? f.color : "#eee" }}>
          <Mini form={k} size={124} />
        </div>
        <span className="dex-chip" style={{ "--c": f.color }}>{dexNo(k)}・{STAGE_LABEL[f.stage]}</span>
        <div className="dex-big">{seen ? f.name : "？？？"}</div>
        <p className="dex-desc">{seen ? f.desc : "まだ であったことが ない…。どんな こ なんだろう？"}</p>

        {seen && k !== "egg" && (
          <>
            <div className="dex-label">ひょうじょう</div>
            <div className="dex-moods">
              {MOODS.map(([m, label]) => (
                <div key={m}><Mini form={k} size={64} mood={m} />{label}</div>
              ))}
            </div>
          </>
        )}

        <div className="dex-label">しんか</div>
        <div className="dex-evo">
          {prev.length > 0 && (
            <>
              <div className="dex-evo-col">{prev.map((x) => mini(x))}</div>
              <span className="dex-arrow">▶</span>
            </>
          )}
          {mini(k, true)}
          {f.next.length > 0 && (
            <>
              <span className="dex-arrow">▶</span>
              <div className="dex-evo-col">{f.next.map((x) => mini(x))}</div>
            </>
          )}
        </div>
        <div className="dex-hint">💡 {f.hint}</div>
      </div>
    </div>
  );
}
