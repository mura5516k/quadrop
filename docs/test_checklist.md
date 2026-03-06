# QUADROP プロトタイプ テスト観点チェック

## 実施環境
- OS: Windows
- 実行方式: Node + ブラウザ（ローカルHTML）
- 対象: `prototype/core.js`, `prototype/app.js`

## 実施済み
- [x] JavaScript構文チェック
  - `node --check prototype/core.js`
  - `node --check prototype/app.js`
- [x] コアロジック自動テスト
  - `node docs/core.test.js`
  - 結果: `All core tests passed.`

## ロジック検証済み項目（自動）
- [x] 盤面初期化
- [x] 同値マージ
- [x] 重力インデックス進行
- [x] 落下停止（圧縮石あり）
- [x] 圧縮石化の厳密判定
- [x] 空マス判定
- [x] 最大数字判定
- [x] ステージ初期障害物配置

## UI手動テスト項目（未実施）
- [ ] ステージ選択モーダル遷移
- [ ] リザルトモーダル遷移
- [ ] プレビュー表示
- [ ] 圧縮警告表示
- [ ] モバイル幅での操作確認

## 既知の制約
- 演出・SE・永続化（ランキング保存等）は未実装
- PvP/課金導線は設計のみで未実装
