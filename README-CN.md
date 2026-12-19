# AICraft Studio — 开源注塑成型与智能制造工业 HMI 工艺工作台

<p align="center">
  <a href="./README.md">English</a> &nbsp;|&nbsp;
  <strong>简体中文</strong> &nbsp;|&nbsp;
  <a href="./README-JA.md">日本語</a> &nbsp;|&nbsp;
  <a href="./README-DE.md">Deutsch</a> &nbsp;|&nbsp;
  <a href="./README-ES.md">Español</a> &nbsp;|&nbsp;
  <a href="./README-VI.md">Tiếng Việt</a>
</p>

[![在线工作台](https://img.shields.io/badge/在线工作台-aicraft4injection.com%2Fstudio-06b6d4?style=flat-square&logo=googlechrome&logoColor=white)](https://aicraft4injection.com/studio/?lang=zh)
[![GitHub Stars](https://img.shields.io/github/stars/aicraft-industrial/aicraft-injection-molding-studio?style=flat-square&logo=github&color=eab308)](https://github.com/aicraft-industrial/aicraft-injection-molding-studio/stargazers)
[![MIT 协议](https://img.shields.io/badge/License-MIT-10b981?style=flat-square)](./LICENSE)
[![Vue 3](https://img.shields.io/badge/Vue_3-TypeScript-3b82f6?style=flat-square&logo=vuedotjs&logoColor=white)](https://vuejs.org/)
[![6语支持](https://img.shields.io/badge/界面语言-6_种制造语言-6366f1?style=flat-square)](#核心工业可视化与功能)
[![零后端架构](https://img.shields.io/badge/架构-零后端_本地优先-f59e0b?style=flat-square)](#架构与数据隐私)

> **一款零后端、本地优先、专为塑料注塑工艺师、T1/T2 试模工程师与工业 AI 开发者打造的开源科学注塑（Scientific Molding）HMI 工作台。对接 [AICraft 注塑工艺算法 API](https://aicraft4injection.com/?lang=zh)，提供物理首模参数计算、A4 标准试模成型条件单打印与 25 种注塑缺陷（缺胶/披锋飞边/缩水/熔接痕/困气烧焦/翘曲变形等）闭环调机。**

![AICraft Studio 工业风 HMI 界面预览](./docs/preview-zh.png)

- **在线零安装使用**：**[https://aicraft4injection.com/studio/?lang=zh](https://aicraft4injection.com/studio/?lang=zh)**
- **免费领 30 次试用 API Key（免绑卡）**：在工作台弹窗内直接填邮箱秒领，或访问 **[https://aicraft4injection.com/?lang=zh#pricing](https://aicraft4injection.com/?lang=zh#pricing)**
- **车间双击便携版（单文件 HTML）**：前往 **[Releases](https://github.com/aicraft-industrial/aicraft-injection-molding-studio/releases/latest)** 下载 `AICraft-Studio-Portable.html`
- **AI 智能体 MCP 服务端（Claude / Cursor / Glama）**：**[aicraft-mcp-server](https://github.com/aicraft-industrial/aicraft-mcp-server)**

---

## 为什么做 AICraft Studio？

一线注塑工程师习惯在注塑机控制屏（HMI）上调机，而不是写 `curl` / JSON，更不想为了试用一套工艺算法去部署 Java、MySQL、Redis 和填写 180+ 个传统 ERP 台账字段。

**AICraft Studio** 彻底抛弃重型后台架构，采用**纯静态前端 + 浏览器本地数据库（Local-First）**：

- **零后端、100% 本地隐私**：你的机台、模具、材料和 `T1 → T2 → T3` 试模履历完全保存在本地浏览器的 **IndexedDB** 中（按试模作业号 Job ID 自动归组，默认折叠展示最新概要、点击展开历史轮次，并支持一键导出/导入 `.json` 工作区备份）；API Key 仅存于本地 `localStorage`，请求直连 AICraft 引擎网关，不经过任何第三方服务器。
- **免 Key 开箱体验**：首次打开即预载 **3 套真实工业模具**（汽车 ABS 2.2mm 中控件、光学 PC 1.8mm 透镜、薄壁 PP 1.0mm 包装盖）的 `T1 首模` 与 `T2 缺陷调优对比` 数据，30 秒看清物理计算与模糊调机的真实能力。
- **内置商用牌号与机台标准库**：除 **10 种常用塑料预设 + 5 档典型机台**外，内置 **168 个商用塑胶牌号库**（SABIC、科思创、巴斯夫、杜邦、东丽、奇美、金发等）与 **66 款商用注塑机规格库**（50T–3300T 海天、恩格尔、阿博格、住友、发那科等），既可只填 ~15 项核心字段秒算，也支持展开 100% 引擎高阶物理参数覆盖。

---

## 核心工业可视化与功能

| 模块 | 核心能力 |
| :--- | :--- |
| **螺杆计量与多段行程图 (SVG)** | 实时绘制螺杆与料筒截面标尺，标注储料终点 `MEL`、多段切换位 `IL0..ILn`、V/P 切换位 `VPTL`、料垫、后松退 `DDAM`、扫掠容积 `cm³` 与物理/中点状态标识。 |
| **料筒、模温与热流道/针阀时序** | 横向呈现 `BT4 → BT3 → BT2 → BT1 → NT` 喷嘴与模温热力管、热流道多温区（1–16 区）矩阵、顺序针阀开闭时序表（同步/级联）及 `Δ °C` 徽章。 |
| **射胶/保压双域多段台阶曲线** | 左半按行程（`MEL → V/P`）画阶梯射速 `IV` 与射压上限 `IP`，过 V/P 线切时间轴画多段保压 `PP × PT` 与冷却 `CT`，调优时叠加前轮虚线基线。 |
| **25 种缺陷与 4 目标闭环调优** | 支持 4 大类缺陷点选、4 档严重度、缺陷位置（近浇口/主体/远浇口）、上轮反馈、4 种优化目标（缺陷消除/缩周期/光学低应力/省料稳重）、质量护栏与 6 项机台实测值。 |
| **物理推理白盒 & 受控试模契约** | 完整展示 `recommend_thinking` 推导步骤、工艺窗口安全余量、逐项参数工程依据，以及受控试模验证 SOP、触发即停红线与逆序安全回退基线。 |
| **折叠式试模履历、A4 工艺卡与开发工具** | **按作业号 (Job ID) 默认折叠的试模履历**（默认展示最新轮次概要，按需手动展开全部历史轮次）、附带 **QA 巡检公差带的 A4 标准工艺设定单打印**、明暗双主题、**6 国语言**、**MPa / bar** 切换，以及 **cURL / Python / JSON / MCP** 代码一键导出。 |

---

## 快速上手（4 种零门槛方式）

### 1. 在线版（推荐 · 0 安装）
直接访问 **[https://aicraft4injection.com/studio/?lang=zh](https://aicraft4injection.com/studio/?lang=zh)**：
1. 先切换 3 套示范模具与 `T1 / T2` 对比体验界面。
2. 点击右上角 **「免费领 30 次试用 Key」**，填邮箱即可秒领并自动激活。
3. 填入你的模具壁厚、总射重与螺杆直径，立即计算首模并闭环调优缺陷。

### 2. 单文件便携版（车间电脑双击即用）
从 [Latest Release](https://github.com/aicraft-industrial/aicraft-injection-molding-studio/releases/latest) 下载 `AICraft-Studio-Portable.html`（或本地执行 `npm run build:portable`），双击用 Chrome/Edge 打开即可，无需 Node.js 或任何服务器。

### 3. Docker 一行自部署（镜像约 22 MB）
```bash
git clone https://github.com/aicraft-industrial/aicraft-injection-molding-studio.git
cd aicraft-injection-molding-studio
docker build -t aicraft-studio .
docker run -d -p 8080:80 --name aicraft-studio aicraft-studio
```
浏览器打开 `http://localhost:8080`。

### 4. 本地源码开发（Vue 3 + TypeScript + Tailwind CSS v4）
```bash
git clone https://github.com/aicraft-industrial/aicraft-injection-molding-studio.git
cd aicraft-injection-molding-studio
npm install
npm run dev
```
浏览器打开 `http://localhost:5173`。

---

## 架构与数据隐私

```text
浏览器前端 (Vue 3 + TypeScript + Tailwind CSS v4 + Dexie IndexedDB)
 ├── 本地 IndexedDB : 机台库 / 模具库 / 材料库 / 试模履历 (T1 → T2 → T3)
 ├── 本地 Storage   : Bearer API Key / 压力单位 / 语言 / 明暗主题
 └── HTTPS 直连 ───▶ https://aicraft4injection.com/v1/*
                      ├── GET  /v1/me          (0 扣费 — 验证 Key 与查询剩余额度)
                      ├── POST /v1/first-shot  (1 额度 — 物理首模工艺推荐)
                      └── POST /v1/optimize    (1 额度 — 25 种缺陷模糊闭环调优)
```

---

## 开源协议

本项目基于 [MIT License](./LICENSE) 开源。
