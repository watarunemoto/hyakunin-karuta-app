# CLAUDE.md — Claude Code 向け設計指針書

このファイルはClaude Codeがプロジェクトを理解するための設計指針書です。
作業を始める前に必ず読んでください。

---

## プロジェクト概要

**百人一首 決まり字トレーナー**
競技かるたの初心者が決まり字を効率よく覚えるためのブラウザ学習アプリ。
`index.html` をブラウザで開くだけで動作する。サーバー・ビルドツール・フレームワーク不要。

---

## 技術方針（重要）

- **Vanilla JS のみ** — React・Vue等のフレームワークは使わない
- **ビルドツールなし** — npm / webpack / vite 等は使わない
- **外部ライブラリなし** — Google Fonts のみ許可
- **サーバーなし** — `file://` プロトコルで直接開いて動作すること
- **localStorageなし** — 習熟度はセッション内メモリのみで保持

コードを変更する際はこれらの制約を厳守すること。

---

## ファイル構成と役割

```
hyakunin-karuta-app/
├── index.html    # 全4画面のHTML。<div id="screen-*"> で画面を定義
├── style.css     # CSS変数ベースの和風デザイン
├── main.js       # アプリロジック全体。グローバル state オブジェクトで状態管理
└── data/
    ├── poems.js      # const POEMS = [...] 100首
    ├── authors.js    # const AUTHORS = [...] 100名
    └── locations.js  # const POEM_LOCATIONS = {...} 地名データ
```

---

## アーキテクチャ

### 画面管理
4つの画面を `display: none / block` で切り替えるシングルページ構成。

```
screen-home      ホーム画面
screen-training  トレーニング画面
screen-list      歌カード一覧画面
screen-detail    歌カード詳細画面
```

画面切り替えは `showScreen(id)` 関数で行う。

### 状態管理
`main.js` の `state` オブジェクトがアプリ全体の状態を保持する。

```js
const state = {
  levels: {},           // poemId -> 習熟度レベル 0〜4
  filter: 'all',        // 出題フィルタ（'all'|'1'|'2'|'3'|'4'）
  streak: 0,            // 連続正解数
  currentPoem: null,    // 現在出題中の歌
  currentChoices: [],   // 現在の4択選択肢
  startTime: null,      // 出題開始時刻（回答速度計測用）
  answered: false,      // 回答済みフラグ
  detailBackScreen: 'screen-list', // 詳細画面からの戻り先
};
```

### 語呂合わせ（歌カード詳細）
- `data/gorohawase.js` に100首分のデータを収録（`kami`: 決まり字に対応する上の句冒頭の漢字表記、`shimo`: 下の句最初のフレーズ漢字）
- A案（読み）：`kimari_ji`（朱色）＋ `shimono_ku_kana` の最初のフレーズ（ひらがな）
- B案（漢字）：`kami`（朱色）＋ `shimo`（漢字）
- 区切りに「｜」を表示し、決まり字と下の句の対応関係を視覚的に強調
- 創作：`sosaku` — 音韻のみ合わせた完全創作の当て字フレーズ（金色で表示）
- `renderDetail()` 内で `GOROHAWASE[poem.id]` を参照して描画

### 序歌セクション（ホーム画面）
- ホーム画面に序歌「難波津に さくやこの花 冬ごもり / 今は（を）春べと さくやこの花」を表示
- 上の句・下の句がフェードインする朗読風アニメーション（`playJokaAnimation()`）
- 第四句の読みは「今は」と「今を」を交互に表示。10秒ごとにフェード切り替え（`updateJokaShimo()`）
- ホーム画面表示中のみインターバルが動作し、離れると停止（`startJokaInterval()` / `stopJokaInterval()`）
- カードをタップすると作者（王仁）・歌の意味・難波津の解説が展開する（`toggleJokaDetail()`）
- 関連グローバル変数：`jokaShimoFlip`（次の読みフラグ）、`jokaInterval`（タイマーID）

### SRS（軽量間隔反復）
- 習熟度レベル 0〜4
- 出題重み：`[8, 4, 2, 1, 0.5][level]`
- 正解 → `+1`（上限4）、不正解 → `-1`（下限0）
- `pickNextPoem()` 関数で重み付きランダム選択

### 選択肢生成（`buildChoices()`）
1. `similar_kimari_ji` に列挙された類似歌を優先
2. 同じ `kimari_ji_length` の歌で補充
3. それでも足りなければランダム補充
4. 正解1首＋囮3首の計4択をシャッフル

---

## データ構造

### POEMS（poems.js）
```js
{
  id: Number,              // 1〜100
  kamino_ku: String,       // 上の句（漢字かな混じり）
  shimono_ku: String,      // 下の句（漢字かな混じり）
  kamino_ku_kana: String,  // 上の句（ひらがな・スペース区切り）
  shimono_ku_kana: String, // 下の句（ひらがな・スペース区切り）
  kimari_ji: String,       // 決まり字（ひらがな）
  kimari_ji_length: Number,// 決まり字の字数
  similar_kimari_ji: [Number], // 類似決まり字の歌ID配列
  author_id: Number,       // AUTHORS への参照
  author: String,          // 作者名（表示用）
  modern_translation: String,
  background: String,
}
```

### AUTHORS（authors.js）
```js
{
  author_id: Number,
  name: String,
  era: String,       // 例："平安時代中期"
  era_year: String,  // 例："973頃–1014頃"
  era_order: Number, // 時代順ソート用（1=飛鳥 2=奈良 3=平安前期 4=平安中期 5=平安後期 6=鎌倉）
  profile: String,
  relations: String, // 同時代の人物・関係性
  poems: [Number],   // この作者が詠んだ歌のID配列
}
```

### POEM_LOCATIONS（locations.js）
```js
{
  [poemId]: [
    {
      name: String,   // 地名
      modern: String, // 現在の地名
      desc: String,   // 説明
      wiki: String,   // Wikipedia URL
    }
  ]
}
```

---

## CSS設計

CSS変数（`:root`）でカラーパレットを管理している。新しいスタイルを追加する際は必ず既存の変数を使うこと。

```css
--ink: #1a1209          /* メインテキスト */
--ink-light: #4a3728    /* サブテキスト */
--paper: #faf6ee        /* 背景 */
--paper-dark: #f0e8d8   /* カード背景 */
--vermilion: #c0392b    /* 朱色：アクセント・決まり字強調・ボタン */
--gold: #c9952a         /* 金色：SRS・タイマー・語呂合わせ等 */
--indigo: #2c3e6b       /* 藍色：見出し・リンク */
--sage: #4a6741         /* 萌黄：正解・進捗バー */
--mist: #8899aa         /* 霞色：補足テキスト */
```

---

## 開発上の注意

### 変更時に必ず確認すること
1. `index.html` を `file://` で開いて動作確認する
2. スマートフォン幅（375px）でのレイアウトを確認する
3. 100首すべてのデータに影響する変更は poems.js を直接編集する

### やってはいけないこと
- `import` / `export` / ES Modules の使用（`file://` では動作しない）
- `fetch()` の使用（`file://` ではCORSエラーになる）
- `localStorage` の使用（設計方針として使わない）
- 外部CDNへの依存追加（Google Fonts以外）

### データ編集時の注意
- `poems.js` の `similar_kimari_ji` は手動で管理されたデータ。変更時は実際の決まり字を確認すること
- `locations.js` の Wikipedia URLは日本語版Wikipediaを使用すること

---

## 直近の開発候補（優先度順）

1. ~~**語呂合わせ表示**~~ → **v4で実装済み**

2. **時代タイムライン**
   - `era_order` を使って100人を時代順に並べた一覧画面
   - 歌カード詳細への導線を持つ

3. **音声読み上げ**
   - Web Speech API（`SpeechSynthesis`）で上の句を読み上げ
   - トレーニング画面のオプション機能として追加

---

## 開発履歴サマリー

| バージョン | 変更内容 |
|-----------|---------|
| v1 | 初版。4画面・SRS・4択トレーニング・歌カード |
| v2 | 作者の時代・同時代の関係性・地名データ（Wikipediaリンク）追加 |
| v3 | ホーム画面に序歌セクション追加（朗読アニメーション・10秒交互表示・タップで解説展開） |
| v4 | 語呂合わせ表示を歌カード詳細に追加（A案：読み／B案：漢字、決まり字を朱色強調） |
