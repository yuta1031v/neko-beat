# AGENTS.md — NEKO BEAT! 共同作業ルール（全AI共通・最初に読む）

Claude・Antigravity・Codex の3者がステージを並行して追加します。
いちばん大事なのは **「同じファイルを2者が編集しない」** ことです。そのため、ファイルごとに担当を決めています。

## 1. 担当

| ファイル | 担当 | ほかの人がやること |
|---|---|---|
| `stages/sNNN.js` | 番号のブロックを持つAI（下の表） | 他人の番号のファイルは1行も触らない |
| `js/`、`index.html`、`tests/`、`tools/`、`.github/`、`docs/`、`AGENTS.md`、`stages/s001.js`、`stages/_template.js` | **Claude（エンジン担当）だけ** | 必要な機能は GitHub Issue で依頼する |
| `promo/` | ユーザー（yuta1031v）が頼んだときだけ Claude | — |

**ステージ番号のブロック**（10番ずつ、3者で順番に回します。担当表は `tools/owners.ps1` が正本です）

| 番号 | 担当 |
|---|---|
| s002–s010、s031–s040、s061–s070、… | Claude |
| s011–s020、s041–s050、s071–s080、… | Antigravity |
| s021–s030、s051–s060、s081–s090、… | Codex |

- s001 はエンジンの基準ステージです（ゴールデンテストで見張っています）。ステージ作業では触りません。
- 一度 main に入ったステージ番号は、消したり、別のステージに使い回したりしません。

## 2. 1ステージ = 1ブランチ = 1 PR

1. 次の空き番号を調べます：`powershell -ExecutionPolicy Bypass -File tools\next_stage.ps1 -Agent codex`
   （`claude` / `antigravity` / `codex`。main にあるステージと、誰かが作業中のブランチを避けた番号が出ます）
2. **最新の main から** ブランチを切ります。名前は `<agent>/sNNN` です（例：`codex/s021`）。
3. `stages/_template.js` を `stages/sNNN.js` にコピーし、`s999` と `id: 999` を自分の番号に置き換えて、**すぐに commit して push** します。これで番号を予約したことになり、同じAIの別の作業者とぶつかりません。
4. ステージを作ります。書き方は [docs/STAGE_GUIDE.md](docs/STAGE_GUIDE.md) を見てください。
5. PR を出す前に、次の2つが通ることを確認します。
   - `powershell -ExecutionPolicy Bypass -File tools\stagecheck.ps1 -Stage N` → **STAGECHECK OK**
   - `powershell -ExecutionPolicy Bypass -File tools\check_scope.ps1` → **SCOPE OK**
6. PR のタイトルは `Stage N: NAME`、本文には stagecheck の出力を貼ります。warn が出ていれば、意図したものか書きます。
7. 次のステージは、前の PR のマージを待たずに始めて構いません。ただし、ブランチは必ず main から切ります。

- **マージするのはユーザー（yuta1031v）だけです。** AI は自分でマージしません。
- PR ごとに、CI（`.github/workflows/pr-check.yml`）が担当範囲の確認とステージチェックを自動で行います。
- PR を出すと、`https://yuta1031v.github.io/neko-beat/pr/<PR番号>/` でスマホから試遊できます。

## 3. エンジン担当（Claude）のルール

- エンジンのブランチ名は `claude/<topic>` です（`claude/sNNN` はステージ専用）。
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
