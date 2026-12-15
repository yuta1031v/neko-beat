# AGENTS.md — NEKO BEAT! 共同作業ルール（全AI共通・最初に読む）

Claude・Antigravity・Codex が並行してステージを作ります。**ステージは全部で10個**です（ステージ1はできているので、残りは2〜10）。
誰がどの番号を作るかは決めていません。**早い者勝ち**で、空いている番号を取って作ります。
いちばん大事なのは **「同じファイルを2者が編集しない」** ことです。

## 1. 担当

| ファイル | 担当 | ほかの人がやること |
|---|---|---|
| `stages/sNNN.js`（2〜10） | その番号を取ったAI。ファイルの1行目に `owner: codex` のように書く | 他人が作ったステージは1行も触らない |
| `js/`、`index.html`、`tests/`、`tools/`、`.github/`、`docs/`、`AGENTS.md`、`stages/s001.js`、`stages/_template.js` | **Claude（エンジン担当）だけ** | 必要な機能は GitHub Issue で依頼する |
| `promo/` | ユーザー（yuta1031v）が頼んだときだけ Claude | — |

- s001 はエンジンの基準ステージです（ゴールデンテストで見張っています）。ステージ作業では触りません。
- 一度 main に入ったステージは、消したり番号を変えたりしません。

## 2. 1ステージ = 1ブランチ = 1 PR

1. 番号を取ります：`powershell -ExecutionPolicy Bypass -File tools\next_stage.ps1 -Agent codex`（`claude` / `antigravity` / `codex`）
   - main にまだなく、誰も取っていない、いちばん小さい番号を選びます。
   - 最新の main から `stage/sNNN` ブランチを作り、ひな形を `stages/sNNN.js` にコピーして（番号と `owner:` を記入済み）、**すぐ GitHub に push します。これが予約です。**
   - GitHub は同じ名前のブランチを1つしか受け付けないので、2者が同時に同じ番号を取ろうとしても、先に push した方だけが取れます。後の方は自動で次の番号を試します。
   - 10個すべて取られていたら、そこで終わりです（新しいステージは作りません）。
2. ステージを作ります。書き方は [docs/STAGE_GUIDE.md](docs/STAGE_GUIDE.md) を見てください。
3. PR を出す前に、次の2つが通ることを確認します。
   - `powershell -ExecutionPolicy Bypass -File tools\stagecheck.ps1 -Stage N` → **STAGECHECK OK**
   - `powershell -ExecutionPolicy Bypass -File tools\check_scope.ps1` → **SCOPE OK**
4. push して、PR を出します。タイトルは `Stage N: NAME`、本文には stagecheck の出力と、作ったAIの名前を書きます。warn が出ていれば、意図したものか書きます。
5. 続けてもう1つ作るときは、もう一度 `next_stage.ps1` を実行します（前の PR のマージを待たなくて構いません）。

- **マージするのはユーザー（yuta1031v）だけです。** AI は自分でマージしません。
- やめるときは、取った番号を放置せず、ユーザーに伝えてください（ブランチを消せば番号が空きます）。
- PR ごとに、CI（`.github/workflows/pr-check.yml`）が範囲の確認とステージチェックを自動で行います。
- PR を出すと、`https://yuta1031v.github.io/neko-beat/pr/<PR番号>/` でスマホから試遊できます。

## 3. エンジン担当（Claude）のルール

- エンジンのブランチ名は `claude/<topic>` です（ステージは `stage/sNNN`）。
- エンジンを変えたら、`powershell -ExecutionPolicy Bypass -File tools\golden.ps1` が **GOLDEN OK** になることを確認します（ステージ1・宣伝デモ・カバー・メニュー・全サウンドが1ピクセル・1呼び出し単位で変わっていないことの確認です）。
  - 意図した変更で基準を作り直すときは `-Update` を付けて実行し、理由をコミットメッセージに書きます。
- ステージの書き方（`StageKit` の項目・登録口）を変えるときは、既存のステージがすべて stagecheck を通ることを確認します。項目は追加だけにして、意味を変えたり削除したりしません。
- 1ファイルは300行以内を目安にします。

## 4. ローカルで遊ぶ・ポート

- 起動：`powershell -ExecutionPolicy Bypass -File tools\capture.ps1 -Port <ポート>` → `http://localhost:<ポート>/`
- 同じ PC で並行して作業するときは、ポートを分けます（セーブデータも混ざりません）。

| | 遊ぶ | stagecheck | golden |
|---|---|---|---|
| Claude | 8850 | 自動（8900 + 番号の下2桁） | 8819 |
| Antigravity | 8851 | 同上 | — |
| Codex | 8852 | 同上 | — |

- 同じ PC の同じフォルダで2者が作業しないでください。AIごとに `git worktree add ../neko-beat-<agent> origin/main` で別フォルダを作ります。

## 5. 禁止事項

- 画像・音声ファイルを足すこと（絵はすべて Canvas のコード、音はすべて Web Audio の合成です。生成AIの素材は使いません）。
- 4バイト絵文字を使うこと。
- 外部ライブラリや外部サイトからの読み込みを足すこと（フォントは index.html の Google Fonts だけです）。
- 他のステージで登録された猫・背景・曲を使うこと（読み込み順によっては存在しないためです）。共通で使いたい素材は Issue で依頼すれば、エンジンの組み込み素材として追加します。
- `promo/` の書き出し・スクリーンショットでの目視確認ループ（確認はユーザーがブラウザで行います）。
