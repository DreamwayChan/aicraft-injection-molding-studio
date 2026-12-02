# AICraft Studio — オープンソース射出成形条件計算＆スマート製造 HMI ワークベンチ

<p align="center">
  <a href="./README.md">English</a> &nbsp;|&nbsp;
  <a href="./README-CN.md">简体中文</a> &nbsp;|&nbsp;
  <strong>日本語</strong> &nbsp;|&nbsp;
  <a href="./README-DE.md">Deutsch</a> &nbsp;|&nbsp;
  <a href="./README-ES.md">Español</a> &nbsp;|&nbsp;
  <a href="./README-VI.md">Tiếng Việt</a>
</p>

[![オンライン版](https://img.shields.io/badge/Live_Studio-aicraft4injection.com%2Fstudio-06b6d4?style=flat-square&logo=googlechrome&logoColor=white)](https://aicraft4injection.com/studio/?lang=ja)
[![GitHub Stars](https://img.shields.io/github/stars/DreamwayChan/aicraft-injection-molding-studio?style=flat-square&logo=github&color=eab308)](https://github.com/DreamwayChan/aicraft-injection-molding-studio/stargazers)
[![MIT License](https://img.shields.io/badge/License-MIT-10b981?style=flat-square)](./LICENSE)
[![Vue 3](https://img.shields.io/badge/Vue_3-TypeScript-3b82f6?style=flat-square&logo=vuedotjs&logoColor=white)](https://vuejs.org/)
[![6言語対応](https://img.shields.io/badge/対応言語-6言語-6366f1?style=flat-square)](#主な産業用-hmi-可視化機能)

> **プラスチック射出成形・スマートマニュファクチャリング向けのバックエンド不要・ローカルファースト産業用 HMI ワークベンチ。[AICraft 射出成形プロセス API](https://aicraft4injection.com/?lang=ja) と連携し、物理演算による初回成形条件算出（サイエンティフィックモールディング）、A4 成形条件表の印刷、および 25 種の成形不良対策（ショートショット、バリ、ヒケ、ウェルドライン、ガス焼け、反り変形、シルバー等）を提供します。**

![AICraft Studio Industrial HMI](./docs/preview-dark.png)

- **オンライン版（インストール不要）**：**[https://aicraft4injection.com/studio/?lang=ja](https://aicraft4injection.com/studio/?lang=ja)**
- **無料 30 回トライアル API キー（カード不要）**：Studio 内モーダルまたは **[https://aicraft4injection.com/?lang=ja#pricing](https://aicraft4injection.com/?lang=ja#pricing)** で即時発行
- **ポータブル単一 HTML 版**：**[Releases](https://github.com/DreamwayChan/aicraft-injection-molding-studio/releases/latest)** から `AICraft-Studio-Portable.html` をダウンロードしてダブルクリック起動
- **AI エージェント向け MCP サーバー**：**[aicraft-mcp-server](https://github.com/DreamwayChan/aicraft-mcp-server)**

---

## AICraft Studio の特長

- **完全ゼロバックエンド＆ローカルプライバシー**：成形機・金型・樹脂マスタおよび `T1 → T2 → T3` 試作履歴はすべてブラウザ内の **IndexedDB** に保存されます（JSON エクスポート／インポート対応）。API キーもローカル保存され、AICraft 計算エンジンへ直接通信します。
- **キー不要ですぐ試せるデモ事例**：代表的な 3 金型（車載 ABS 2.2mm、光学 PC 1.8mm、薄肉 PP 1.0mm）の `T1 初回条件` と `T2 不良修正差分` をあらかじめ内蔵。
- **物理演算に必要な約 15 項目へ厳選**：汎用樹脂 10 種（PP / ABS / PC / PA66 / POM / PMMA 等）と代表成形機 5 機種（80t〜450t）をプリセット済み。

---

## 主な産業用 HMI 可視化機能

| モジュール | 概要 |
| :--- | :--- |
| **スクリュー計量・ストローク図 (SVG)** | 計量完了位置 `MEL`、多段切替 `IL0..ILn`、V/P 切替 `VPTL`、クッション、サックバック `DDAM`、掃引容積 `cm³` を視覚化。 |
| **シリンダ・金型温度プロファイル** | `BT4 → BT1 → NT` ノズルおよび金型／ホットランナー温度をゾーン別ヒートバーと `Δ °C` 差分付きで表示。 |
| **多段射出・保圧ステップ曲線** | ストローク軸の射出速度 `IV`・射出圧力 `IP` と時間軸の保圧 `PP × PT`・冷却 `CT` を前回ベースライン重ね合わせ付きで描画。 |
| **25 種成形不良クローズドループ調整** | 充填・外観・寸法重量・離型の 4 カテゴリから不良チップを選択し、4 段階の重度と 6 項目の実測値から安全な修正差分を算出。 |
| **物理推論ホワイトボックス** | `recommend_thinking` の演算ステップ、プロセスウィンドウ余裕度、項目別エンジニアリング根拠を表示。 |
| **現場＆開発者ツール** | **A4 成形条件設定シート印刷**、ダーク HMI／ブループリントライト切替、**6 言語対応**、`MPa / bar` 単位切替、**cURL / Python / JSON / MCP** コード出力。 |

---

## クイックスタート

```bash
# ローカル開発起動
git clone https://github.com/DreamwayChan/aicraft-injection-molding-studio.git
cd aicraft-injection-molding-studio
npm install
npm run dev

# Docker セルフホスト（約 22 MB）
docker build -t aicraft-studio .
docker run -d -p 8080:80 --name aicraft-studio aicraft-studio
```

---

## ライセンス

[MIT License](./LICENSE)
