// 形態の定義  stage: 0=おいも（キーは egg） 1=ベビー 2=こども 3=おとな
// next: 進化先（ずかんの「しんか」表示用）  desc / hint: ずかんの説明文・進化のヒント
export const FORMS = {
  egg:    { name: "おいも",           stage: 0, color: "#b0447e", next: ["baby"],
            desc: "ほかほかの ふしぎな さつまいも。なかで なにかが ことこと うごいている…", hint: "みんな ここから はじまるよ" },
  baby:   { name: "ぷにベビー",       stage: 1, color: "#ffe08a", next: ["childG", "childB"],
            desc: "うまれた ばかりの おいもっち。なんでも くちに いれたがる くいしんぼう。", hint: "おいもを みまもっていると うまれるよ" },
  childG: { name: "ぷにまる",         stage: 2, color: "#8fd3ff", next: ["adultS", "adultG", "adultB"], // よく世話された
            desc: "まんまるで げんき いっぱい。うれしいと みみを ぱたぱた させる。", hint: "ベビーを ていねいに おせわすると…？" },
  childB: { name: "とげぷに",         stage: 2, color: "#b49ad6", next: ["adultG", "adultB"], // 世話がいまいち
            desc: "ちょっぴり ひねくれもの。とげとげは さみしい きもちの しるし。", hint: "ベビーの おせわが すこし たりないと…？" },
  adultS: { name: "きらぷにドラゴン", stage: 3, color: "#ffb3d1", next: [], // 最高のお世話
            desc: "でんせつの おいもっち。きらきらの つばさで そらを とぶ ゆめを みる。", hint: "ぷにまるを さいこうに おせわすると…？" },
  adultG: { name: "もこぷに",         stage: 3, color: "#9be7a8", next: [], // ふつうに良い
            desc: "もこもこの からだが じまん。いっしょに いると ぽかぽか する。", hint: "こどもを しっかり おせわすると…？" },
  adultB: { name: "やみぷに",         stage: 3, color: "#6c6c8a", next: [], // お世話不足
            desc: "よるが だいすき。ほんとうは もっと かまって ほしい みたい。", hint: "おせわが たりないと…？" },
};

export const STAGE_NAMES = ["おいも", "ベビー期", "こども期", "おとな期"];

// 進化までの時間（秒）。テスト用に短め。tabidachi = おとなが たびだつ（育成おわり）年齢
export const EVOLVE_AT = { egg: 15, baby: 120, child: 300, tabidachi: 600 };
export const HISTORY_MAX = 10; // ずかんに のこす「これまでの きろく」の件数
export const SHARE_URL = "https://kouichi-katsuta.github.io/punicchi/"; // X シェアに のせる ゲームの URL

export const STAT_KEYS = ["hunger", "happy", "clean", "energy"];

export const STAT_META = {
  hunger: { icon: "🍙", label: "おなか", color: "#e2793f" },
  happy:  { icon: "🎵", label: "きげん", color: "#e04f8a" },
  clean:  { icon: "🫧", label: "きれい", color: "#3b8fd0" },
  energy: { icon: "⚡", label: "げんき", color: "#c9a20a" },
};

export const STORAGE_KEY = "punicchi";

// あそぶ：○×クイズの問題 [もんだい, こたえ(true=○), ひとこと]
export const QUIZ = [
  ["いちごは あかい くだもの", true, "あまくて おいしいね"],
  ["ぞうの はなは ながい", true, "はなで みずも のめるよ"],
  ["ペンギンは そらを とべる", false, "およぐのが とくいだよ"],
  ["1たす1は 3", false, "こたえは 2だよ"],
  ["おひさまは にしから のぼる", false, "ひがしから のぼるよ"],
  ["さかなは みずの なかで くらす", true, "えらで いきを するよ"],
  ["ゆきは あつい", false, "ゆきは つめたいよ"],
  ["1しゅうかんは 7にち", true, "げつ〜にちで 7にち"],
  ["かえるの こどもは おたまじゃくし", true, "あしが はえて かえるに なるよ"],
  ["くもの あしは 6ぽん", false, "くもの あしは 8ぽん"],
  ["うさぎの みみは みじかい", false, "ながい みみだね"],
  ["こおりは みずが こおったもの", true, "とけると みずに もどるよ"],
  ["いぬは「ニャー」と なく", false, "いぬは「ワン」だよ"],
  ["3たす2は 5", true, "せいかい！"],
  ["とけいの はりは みぎまわり", true, "みぎに くるくる まわるよ"],
  ["バナナの かわは きいろい", true, "むいて たべようね"],
  ["にわとりは たまごを うむ", true, "まいにち うむことも あるよ"],
  ["つきは じぶんで ひかっている", false, "おひさまの ひかりで ひかるよ"],
];
