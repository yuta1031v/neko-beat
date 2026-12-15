# NEKO BEAT!

1タップのねこリズムバトル。船長の掛け声（STRAIGHT! / TURN RIGHT! / TURN LEFT!）に合わせて、三毛猫が魚満載のボートを漕ぎます。
HTML5 Canvas 2D と Web Audio だけで動きます。画像・音声ファイルはありません（絵も音もすべてコードで作っています）。

- 遊ぶ：https://yuta1031v.github.io/neko-beat/
- ローカル：`powershell -ExecutionPolicy Bypass -File tools\capture.ps1` → http://localhost:8765/

## ステージを追加する

ステージは全部で10個（`stages/s001.js`〜`s010.js`）。Claude・Antigravity・Codex が、空いている番号を早い者勝ちで取って並行して作ります。

- ルール（担当・番号の取り方・ブランチ・PR）：[AGENTS.md](AGENTS.md)
- 書き方：[docs/STAGE_GUIDE.md](docs/STAGE_GUIDE.md)、ひな形：[stages/_template.js](stages/_template.js)

## 構成

```
index.html          画面とスクリプトの読み込み（エンジン → stages/s001.js）
js/                 エンジン（担当は Claude だけ）
  config.js         URLモード・調整値（P）・設定・記録・テキスト
  util.js           計算・乱数・描画の補助
  chart.js          譜面とシミュレーション（決定論的）
  cats.js / river.js / boat.js / hud.js / menu.js   描画
  audio.js          効果音・声・曲（Web Audio の合成）
  stages.js         StageKit（ステージの登録と読み込み）
  game.js / practice.js / app.js   ゲームの流れ・練習モード・入力とループ
stages/             1ステージ = 1ファイル。stages/list.js はサーバーとビルドが自動で作る（コミットしない）
tests/              golden.js（エンジン変更の確認）、stagecheck.js（ステージの自動プレイ確認）
tools/              capture.ps1（サーバー・撮影）、golden.ps1、stagecheck.ps1、check_scope.ps1、next_stage.ps1、pack_itch.ps1、make_promo.ps1
promo/              宣伝素材（カバーGIF・15秒動画・スクショ）
```

## URL オプション

- `?autopro=1`：15秒の宣伝デモ（クリックで音つき）、`?shot=1`〜`4`：スクショの瞬間、`?cover=1`：630×500 のカバーループ
- 宣伝素材の書き出し：`powershell -ExecutionPolicy Bypass -File tools\make_promo.ps1`
- itch.io 用 zip：`powershell -ExecutionPolicy Bypass -File tools\pack_itch.ps1` → `dist\neko-beat-itch.zip`
