# ぷにっち — たまごっち風ブラウザ育成ゲーム

小さな生き物を育てて進化させるブラウザゲーム。ビルド不要の単一 HTML ファイル構成。

## 構成

- `index.html` — ゲーム本体（HTML / CSS / JavaScript をすべて1ファイルに収録）
- 外部ライブラリ・ビルドツール・サーバーは不要。ブラウザで `index.html` を直接開けば動く
- `react-app/` — 同じゲームの React + Vite 版。詳細は `react-app/CLAUDE.md`。仕様を変えるときは両方の整合に注意
- `.github/workflows/deploy.yml` — `main` への push で `react-app/` をビルドし GitHub Pages に公開（https://kouichi-katsuta.github.io/punicchi/）

## ゲーム仕様

### ステータス（0〜100）
| キー | 表示名 | 主な増減 |
|---|---|---|
| `hunger` | おなか | ごはんで +30、時間で減少 |
| `happy` | きげん | あそぶで +10〜40、汚れていると減少が加速 |
| `clean` | きれい | おふろで 100 に回復、時間・食事で減少 |
| `energy` | げんき | ねるで回復、あそぶで -15 |

- `tick()` が 1 秒ごとに実行され、各ステータスを減らし年齢 `age`（秒）を進める
- 睡眠中は `energy` が +2/秒で回復し、満タンになると自動で起きる
- `hunger` と `happy` が両方 0 になるとゲームオーバー（`gameOver()`）

### アクション
- `feed()` ごはん / `play()` あそぶ / `bath()` おふろ / `toggleSleep()` ねる・おきる
- あそぶは○×クイズ（`QUIZ` からランダムに 3 もん、`nextRound()`）。せいかい数 × 10 + 10 だけきげんが上がる。React 版は `QUIZ` を `game/constants.js` に定義
- おいも期（`egg`）と睡眠中は一部の操作を無効化（`render()` で制御）

### 進化
`FORMS` オブジェクトで全形態を定義。`stage` は 0=おいも（うまれる前。キーは `egg`） / 1=ベビー / 2=こども / 3=おとな。

```
egg ─(15秒)→ baby ─(120秒)→ childG（お世話スコア≥60）
                            └→ childB（<60）
childG/childB ─(300秒)→ adultS（childG かつ スコア≥75）
                       → adultG（スコア≥55）
                       → adultB（それ以外）
```

- 進化タイミングは `EVOLVE_AT` で定義（秒）。現在はテスト用に短め
- お世話スコア = 各ステータス平均の時間平均（`careSum / careN`）。進化ごとにリセット
- 判定は `checkEvolve()`、演出は `evolve()`

### ひとこと（キャラのセリフ）
- こども期以降（`TALK_MIN_STAGE` = 2）のキャラは、タッチ／クリック（`$("pet").onclick`）と `TALK_EVERY`（20 秒）ごとに、キャラの上のふきだし（`#bubble`）で一言しゃべる（`talk()`）。表示時間は `TALK_SHOW_MS`
- セリフは `TALK[形態キー]` に きもち別（`normal` / `sad` / `sleep`）の配列で定義し、ランダムに選ぶ（同じセリフは続けて出さない）。`sad` は困り顔と同じ条件、`sleep` は睡眠中の寝言。ない きもちは `normal` を使い、キャラごとなければしゃべらない
- オーバーレイ（あそぶ・進化）表示中は自動ではしゃべらない
- React 版は `game/talk.js`（`TALK` / `pickLine()`）、`useGame` の `bubble` と `actions.tapPet()`。セリフを変えたら両方そろえる

### たびだち（育成おわり）と ルート記録
- おとなが `EVOLVE_AT.tabidachi`（600 秒）になると「たびだち」で育成おわり。ゲームオーバーも育成おわりとして同じ けっか画面を出す（`finish(end)` → `showResult()`）
- `S.end` は `null` / `"tabidachi"` / `"dead"`。おわったあとは `tick()` を止め、操作を無効化
- `S.route` に進化ごとの `{ form, age, score }` を記録（score は進化を決めたときのお世話スコア）。けっか画面の スコアは一生ぶんの平均 `lifeSum / lifeN`
- けっか画面の「𝕏 で シェア」は `https://x.com/intent/post` を開くだけ（文章＋`SHARE_URL`。画像は添付できない）
- おわるたびに `S.history`（最新 `HISTORY_MAX` = 10 件）に追加し、ずかんの「これまでの きろく」に表示。`seen` と同じくリセット後も引き継ぐ
- ルート記録より前のセーブデータは、読み込み時にわかる範囲でルートを補う
- React 版はロジックが `game/logic.js`（`finish` / `shareUrl` / `lifeScore`）、画面が `components/Overlays.jsx` の `ResultDialog`

### 描画
- キャラクターは `drawPet()` が形態ごとに SVG を組み立てて描画
- `assets/pets/` に `形態キー.png` / `形態キー_sad.png` / `形態キー_sleep.png` があればそちらを優先（`PET_IMG_DIR` / `petImageUrl()`）。表情別 → 形態別 → SVG の順にフォールバック。React 版は `react-app/public/pets/`（`game/petImages.js`）
- 低ステータス時は困り顔、睡眠中は閉じ目
- 本体 `.device` は 360px 固定幅。`fitScale()` が画面に収まるよう `transform: scale()` で縮小する（拡大はしない。body はスクロールしない）。React 版は `hooks/useFitScale.js`。背の低い画面ではタイトル画面を `@media (max-height:560px)` で詰める
- エフェクト（`fx()`）、アニメーション（`anim()`：bounce / jump / shake）は CSS keyframes

### タイトル画面
- 起動時にタイトル画面（`showTitle()`）を表示し、「はじめる / つづきから」で `startGame()`。タイトル中は `tick()` を止める
- ゲーム画面右下の「🏠 タイトル」で `backToTitle()`：進捗を `save()` してタイトルへ戻り、時間を止める
- ロゴ画像は `TITLE_LOGO`（既定 `assets/logo.svg`）。読み込めないと文字ロゴにフォールバック
- 画面下部にコピーライト「© OimoNana」とバージョン `VERSION` を表示。React 版は `package.json` の `version` を使うので両方そろえる

### 保存
- `localStorage` のキー `punicchi` に状態 `S` を JSON で保存（5 秒ごと＋操作時）
- 読み書きは try/catch で囲んでいる（ストレージが使えない環境でも動作継続）
- ずかん用の既出形態リスト `S.seen` はリセット後も引き継ぐ

### ずかん
- 全画面のずかんページ（`openDex()` / `renderDex()`）。タイトル画面とゲーム中の「📖 ずかん」ボタンの両方から開ける。開いているあいだは `tick()` を止める（時間が進まない）
- 段階ごとのカード一覧（見ていない形態はシルエット）→ タップで詳細（`showDexDetail()`：せつめい・ひょうじょう3種・しんかの つながり・ヒント）
- 説明文・ヒント・進化先は `FORMS` の `desc` / `hint` / `next`。React 版は `components/DexPage.jsx`

## 開発メモ

- 新しい形態を追加するときは `FORMS` に定義（`desc` / `hint` / `next` も）と `TALK` にセリフを足し、`drawPet()` の `switch` に SVG を追加、`checkEvolve()` に分岐条件を追加する
- バランス調整は `tick()` 内の減少量と各アクションの増減値で行う
- UI テキストはひらがな中心（子どもでも読めるトーン）を維持する
- 動作確認はブラウザで開き、開発者ツールで `localStorage.removeItem("punicchi")` するとまっさらな状態から試せる
