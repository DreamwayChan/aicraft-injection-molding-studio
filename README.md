# AICraft Studio — Open-Source Injection Molding Process HMI

[![Live Studio](https://img.shields.io/badge/Live_Studio-aicraft4injection.com%2Fstudio-06b6d4?style=flat-square&logo=googlechrome&logoColor=white)](https://aicraft4injection.com/studio/)
[![License: MIT](https://img.shields.io/badge/License-MIT-10b981?style=flat-square)](./LICENSE)
[![Vue 3](https://img.shields.io/badge/Vue_3-TypeScript-3b82f6?style=flat-square&logo=vuedotjs&logoColor=white)](https://vuejs.org/)
[![Zero Backend](https://img.shields.io/badge/Architecture-Zero--Backend_Local--First-f59e0b?style=flat-square)](#architecture--privacy)

> **An open-source, zero-backend Industrial HMI workbench for scientific injection molding first-shot process calculation and closed-loop defect optimization — powered by the [AICraft Injection Process API](https://aicraft4injection.com).**

![AICraft Studio Industrial HMI](./docs/preview-dark.png)

- **Instant Online Workbench (Zero Install)**: **[https://aicraft4injection.com/studio/](https://aicraft4injection.com/studio/)**
- **Free 30-Call Trial API Key (No Credit Card)**: Claim directly inside the Studio modal or at **[https://aicraft4injection.com/#pricing](https://aicraft4injection.com/#pricing)**
- **Single-File Portable HTML (Double-Click to Run)**: Download `AICraft-Studio-Portable.html` from **[Releases](https://github.com/DreamwayChan/aicraft-studio/releases/latest)**
- **MCP Server for AI Agents (Claude / Cursor / Glama)**: **[aicraft-mcp-server](https://github.com/DreamwayChan/aicraft-mcp-server)**

---

## Why AICraft Studio?

Most injection molding engineers live on the press controller — not in `curl`, JSON payloads, or heavy enterprise ERP suites requiring Java, MySQL, and 180+ master-data fields.

**AICraft Studio** replaces bloated legacy molding platforms with a **pure static, Local-First Industrial HMI** that anyone can open in seconds:

- **Zero Backend, 100% Local Privacy**: Your machines, molds, polymers, and `T1 → T2 → T3` trial history are stored strictly inside your browser's **IndexedDB** (with 1-click JSON export/import). Your API key stays in `localStorage` and calls the AICraft calculation engine directly over HTTPS.
- **Interactive Showcase Out of the Box**: Inspect **3 real industrial molds** (*Automotive ABS 2.2 mm*, *Optical PC 1.8 mm*, *Thin-Wall PP 1.0 mm*) with pre-computed `T1 First-Shot` and `T2 Defect Diff` results before even entering an API key.
- **Only ~15 Algorithm-Critical Fields**: Pre-seeded with **10 common engineering resins** (`PP`, `ABS`, `PC`, `PC+ABS`, `PA6`, `PA66`, `POM`, `PMMA`, `PBT`, `PE-HD`) and **5 press tonnages** (`80T–450T`, hydraulic & all-electric).

---

## Industrial HMI Visualizations & Features

| Module | What You Get |
| :--- | :--- |
| **Screw Stroke & Cushion Map (SVG)** | Real-time technical cross-section showing `MEL` (shot end), multi-stage switch points (`IL0..ILn`), `VPTL` (V/P switch), cushion, suck-back (`DDAM`), swept volume (`cm³`), and physical vs. midpoint status badge. |
| **Barrel & Mold Thermal Profile** | Horizontal thermal cartridge strip (`BT4 → BT3 → BT2 → BT1 → NT` + Mold Temp & Hot Runner) with color-coded heat bars and `Δ °C` tuning badges. |
| **Dual-Domain Step Profile Chart** | Stroke-domain filling velocity (`IV`) & pressure ceiling (`IP`), glowing V/P divider, time-domain packing stages (`PP × PT`), cooling block (`CT`), and dashed previous-round overlay. |
| **25-Defect Closed-Loop Tuning** | Visual chip selector across 4 engineering groups (*Filling, Surface, Dimension/Weight, Demolding*), 4 severity levels (`mild / moderate / severe / critical`), and 6 optional machine readings (mold temp, peak pressure, speed, cushion, V/P pos, part weight). |
| **Explainable Physics Whitebox** | Renders `recommend_thinking` calculation traces, process-window headroom gauges, and per-parameter engineering rationale. |
| **Shop-Floor & Developer Tools** | A4 **Print Setup Sheet**, **Dark HMI / Blueprint Light** dual theme, **6 Languages (`EN / 中文 / 日本語 / Deutsch / Español / Tiếng Việt`)**, **MPa / bar** unit switch, and live **cURL / Python / JSON / MCP** code export. |

---

## Quick Start (4 Zero-Friction Ways)

### 1. Hosted Online (Recommended — 0 Install)
Open **[https://aicraft4injection.com/studio/](https://aicraft4injection.com/studio/)**.
1. Explore the 3 built-in industrial molds and `T1 → T2` defect diffs immediately.
2. Click **"Unlock 30 Free Calls"** → enter your email to claim an instant 30-call trial API key (no card required).
3. Enter your own mold wall thickness, shot weight, and screw diameter → compute physical first-shot settings & tune defects.

### 2. Portable Single-File HTML (Shop-Floor PCs)
Download `AICraft-Studio-Portable.html` from the [Latest Release](https://github.com/DreamwayChan/aicraft-studio/releases/latest) (or build it yourself with `npm run build:portable`) and double-click it in Chrome/Edge — no Node.js, Docker, or web server needed.

### 3. Docker Self-Hosting (~22 MB Image)
```bash
git clone https://github.com/DreamwayChan/aicraft-studio.git
cd aicraft-studio
docker build -t aicraft-studio .
docker run -d -p 8080:80 --name aicraft-studio aicraft-studio
```
Open `http://localhost:8080`.

### 4. Local Development (Vue 3 + TypeScript + Tailwind CSS v4)
```bash
git clone https://github.com/DreamwayChan/aicraft-studio.git
cd aicraft-studio
npm install
npm run dev
```
Open `http://localhost:5173`.

---

## Architecture & Privacy

```text
Browser (Vue 3 + TypeScript + Tailwind CSS v4 + Dexie IndexedDB)
 ├── Local IndexedDB: Machines, Molds, Polymers, Trial History (T1 → T2 → T3)
 ├── Local Storage  : Bearer API Key, Units (MPa/bar), Language (EN/ZH), Theme
 └── Direct HTTPS ──▶ https://aicraft4injection.com/v1/*
                       ├── GET  /v1/me          (0 credits — verify key & quota balance)
                       ├── POST /v1/first-shot  (1 credit  — physical first-shot setup)
                       └── POST /v1/optimize    (1 credit  — 25-defect fuzzy optimization)
```

---

## 中文简介

**AICraft Studio** 是一款面向注塑工艺师与模具试模工程师的**零后端、开源工业风 HMI 工艺工作台**：

- **开箱即用**：无需部署 Java/MySQL，直接访问在线版 **[aicraft4injection.com/studio/](https://aicraft4injection.com/studio/)** 或下载 Release 中的 `AICraft-Studio-Portable.html` 双击即可使用；所有机台、模具、材料和试模履历 100% 保存在本地浏览器（支持 JSON 一键导入/导出）。
- **核心可视化**：螺杆计量与行程动态 SVG 标尺、料筒温区热力条、射胶/保压双域多段台阶曲线、25 种缺陷芯片闭环调优（Before → After Diff 高亮）、物理推理白盒与安全余量、A4 机台工艺设定单打印，以及一键导出 `cURL / Python / MCP` 代码。
- **免费试用**：内置 3 套完整示范模具；填邮箱即可免费领取 **30 次完整 API 额度（免绑卡）**，满意后同邮箱订阅 `$19/月（1,000 次）` 自动无缝升级同一密钥。

---

## License

Released under the [MIT License](./LICENSE).
