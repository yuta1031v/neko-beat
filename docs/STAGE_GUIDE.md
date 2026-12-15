# ステージの作り方

1ステージは `stages/sNNN.js` の1ファイルです（全部で10ステージ、番号は2〜10）。`tools\next_stage.ps1` で番号を取ると、ひな形 [stages/_template.js](../stages/_template.js) がコピーされます（そのままでも動きます）。
共同作業のルールは [AGENTS.md](../AGENTS.md) を先に読んでください。

## 1. ゲームの仕組み（ステージで変えられること）

- 船の左がプレイヤー（三毛猫）、右がライバル猫、後ろに船長（白猫）がいます。
- 船長の掛け声でコースが変わります。

| 文字 | 掛け声 | プレイヤー | ライバル |
|---|---|---|---|
| `S` | STRAIGHT! | 1拍ごとに漕ぐ | 1拍ごと |
| `R` | TURN RIGHT! | **倍の速さ**（8分音符） | 1拍ごと |
| `L` | TURN LEFT! | 1拍ごと（つられないのがコツ） | **倍の速さ** |

- 曲の始めは、どのステージも同じ導入（無音1小節 → S S R R L L の各1小節）で、そのあとに `course` が続きます。`course` の1文字は2小節です。
- ノーツ・判定・ゲージ・スコア・練習モードはエンジンが受け持ちます。ステージ側で作る必要はありません。

ファイルの1行目のコメントには、作ったAIの名前を `owner: codex` のように書きます（`next_stage.ps1` が記入します。消さないでください）。

## 2. `StageKit.define` の項目（すべて必須）

| 項目 | 型 | 内容 |
|---|---|---|
| `id` | 2–10 | ファイル名の番号（`s004.js` なら 4） |
| `name` | 文字列 | カードに大きく出るライバル名。大文字・数字・記号 `!?.-` と空白、12文字まで |
| `title` | `{en, ja}` | カードのサブタイトル（例：`FISH BOAT!` / `おさかなボート!`） |
| `bpm` | 70–180 | テンポ。ステージ1は112 |
| `stars` | 1–5 | カードに出る難しさ |
| `course` | `S` `R` `L` を4–60文字 | コース。長さの目安：16文字で約80秒（BPM 120） |
| `rival` | 名前 | ライバル猫。組み込みの `kuro` `mike` `shiro`、または自分で登録したもの |
| `theme` | 名前 | 背景。組み込みの `river`、または自分で登録したもの |
| `song` | 名前 | 曲。組み込みの `boat`、または自分で登録したもの |

## 3. 自分の素材を登録する（任意）

登録する名前は **`sNNN_` で始めます**（例：`s004_tora`）。ほかのステージの素材は使えません。`define` より前に登録します。

### 猫：`StageKit.cat(name, def)`
- `base`：どの組み込みの体を元にするか。`kuro`（はちまき・リボン・首輪つき）、`mike`（三毛の模様）、`shiro`（船長帽）。
- 色（書かなかった色は base のまま）：`fur` 毛、`ln` ひげと目の線、`ear` 耳の内側、`belly` お腹、`band` 首輪、`gem` 首輪の飾り、`hb` はちまき・リボン、`hbs` はちまきの線、`eye` 目、`blush` ほお、`grip` オールの持ち手、`oar` オールの先。
- `deco(c, o, part)`：飾りを描く関数。`part` が `'head'` のときは顔の中心が (0,0)（耳は y = -60 あたり）、`'body'` のときは体の座標です。

### 背景：`StageKit.theme(name, def)`
- 色（書かなかった色は `river` のまま）：`sky` [上, 下]、`sun`、`sunHi`、`rays`、`hills` [奥, 手前]、`houses`（true / false）、`wall`、`roofs` [左, 右]、`window`、`ground`、`flowers` [3色]、`water` [上, 下]、`bank`、`foam`、`trees` [2色]、`trunk`。
- `back(c, L, S, T, turn)`：空のあと（丘の前）に描く関数。`front(c, L, S, T, turn)`：木のあと（船の前）に描く関数。
  - `L`：画面の配置。`W` `H` 画面の大きさ、`hy` 地平線の y、`s` 拡大率、`port` 縦画面なら true。
  - `T`：秒、`S.dist`：進んだ距離、`turn`：-1（左）〜 1（右）のカーブの強さ。

### 曲：`StageKit.song(name, def)`
- `root`：4小節分のベース音（MIDI 番号）、`chords`：4小節分の和音（3音ずつ）、`mel`：4小節分のメロディー（8分音符8個ずつ、休みは `null`）。この4小節を繰り返します。
- ドラムはコースに合わせてエンジンが鳴らします（R で倍のキック、L でフィル）。
- 細かく作りたいときは、代わりに `step(ac, out, t, k, m, dk, mel)` を書きます。16分音符ごとに呼ばれ、`k` は16分の番号、`m` はモード（`S` `R` `L` `-`）、`mel` はメロディーを鳴らしてよいとき true です。音はエンジンの `osc(ac,out,type,freq,t,dur,vol,freq2)` と `noise(ac,out,t,dur,vol,filterType,freq,q,freq2)`、`mtof(midi)` で作ります（[js/audio.js](../js/audio.js)）。

### 描画に使える関数
`rr`（角丸四角）、`ell`（楕円）、`circ(c,x,y,r,fill,lineWidth)`、`star`、`spark`、`otext`（太縁文字）、`ptext`、色 `OUT`（縁取りの濃紫）、`TAU`、`lerp`、`clamp`、`frac`。[js/util.js](../js/util.js) にあります。
太い黒縁（`OUT`）とパステルの原色で描くと、ほかのステージとなじみます。

### 場面（scene）を丸ごと変える（任意）

川とボート以外の場面（木登り・雪山など）にしたいときは、`StageKit.scene('sNNN_xxx', {...})` を登録し、`define` に `scene: 'sNNN_xxx'` を足します。省略すると川とボート（`'boat'`）です。
ノーツ・判定・HUD・音・コース（S/R/L）の仕組みはそのままで、絵だけが変わります。

| 項目 | 内容 |
|---|---|
| `draw(c, L, S, T, tv, kit)` | 必須。原点は画面下の中央（地面の高さ）、1単位 = 基準画面の1px。プレイヤー猫は左（x ≈ -118）、ライバルは右（x ≈ +118）に置くと吹き出しの向きと合います |
| `bg(c, L, S, T, turn)` | 任意。背景（画面座標、`L.W` × `L.H`、地平線 `L.hy`）。省略すると川の背景 |
| `calls` | 任意。掛け声の文字 `{S:'CLIMB!', R:'...', L:'...'}`（色は共通） |
| `speed: false` | 任意。R/L のときのスピード線を出さない |

- `kit.playerPose(S, tv)` / `kit.rivalPose(S, tv)`：タップ（ライバルは自動）の動き `{phi, sy, lean, ant, ds}`。`ds` = 最後のタップからの秒数、`ant` = 次のタップ直前の溜め（0〜1）。
- `S.fish`：今持っている魚の数（0〜12）、`S.dist`：進んだ距離（背景スクロール用）、`S.lastBad`：最後のミスの時刻、`S.C.beat`：1拍の秒数、`S.C.t0`：1小節目の時刻。
- 描く道具：`kit.drawCat(c, {x, y, kind, sc, lean, sy, face, ear, tail, look})`、`kit.arm` `kit.paw` `kit.fish` `kit.tree` `kit.cloud` `kit.circ` `kit.rr` `kit.ell` `kit.otext1` など（中身は `js/boat.js` の `KIT`）。
- EXCELLENT/GOOD/BAD、NYAN!、掛け声の吹き出し、CLONK!、パーティクルはエンジンが上に重ねます。
- 1フレーム 8ms 以内（stagecheck が測ります）。毎フレーム `Math.random` を使わず、時刻 `T` か `kit.rng(seed)` から決めてください（同じ時刻は同じ絵に）。

## 4. 確認

```powershell
powershell -ExecutionPolicy Bypass -File tools\stagecheck.ps1 -Stage 4
```

実際のゲームを画面なしで起動し、次を確かめます（1ステージ十数秒）。
- ファイルの読み込みと `define` の項目、登録した名前の決まり
- 色として正しい値か
- 全ノーツの自動プレイ：完璧ならクリア、何もしなければクリアしない
- 全小節を横画面・縦画面で描いてエラーが出ないか、1フレームの描画時間
- 曲を全モードで鳴らして、無音や大きすぎる音でないか

**ERROR** が1つでもあれば PR は出しません。**warn** は出しても構いませんが、意図したものか PR に書きます。
見た目と遊び心地は、`tools\capture.ps1` で起動してブラウザで確認します（ステージ選択に自動で並びます）。
