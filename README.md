# AICraft Studio — Open-Source Injection Molding & Smart Manufacturing HMI Workbench

<p align="center">
  <strong>English</strong> &nbsp;|&nbsp;
  <a href="./README-CN.md">简体中文</a> &nbsp;|&nbsp;
  <a href="./README-JA.md">日本語</a> &nbsp;|&nbsp;
  <a href="./README-DE.md">Deutsch</a> &nbsp;|&nbsp;
  <a href="./README-ES.md">Español</a> &nbsp;|&nbsp;
  <a href="./README-VI.md">Tiếng Việt</a>
</p>

[![Live Studio](https://img.shields.io/badge/Live_Studio-aicraft4injection.com%2Fstudio-06b6d4?style=flat-square&logo=googlechrome&logoColor=white)](https://aicraft4injection.com/studio/)
[![GitHub Stars](https://img.shields.io/github/stars/aicraft-industrial/aicraft-injection-molding-studio?style=flat-square&logo=github&color=eab308)](https://github.com/aicraft-industrial/aicraft-injection-molding-studio/stargazers)
[![License: MIT](https://img.shields.io/badge/License-MIT-10b981?style=flat-square)](./LICENSE)
[![Vue 3](https://img.shields.io/badge/Vue_3-TypeScript-3b82f6?style=flat-square&logo=vuedotjs&logoColor=white)](https://vuejs.org/)
[![Languages](https://img.shields.io/badge/UI_Languages-EN%20%7C%20ZH%20%7C%20JA%20%7C%20DE%20%7C%20ES%20%7C%20VI-6366f1?style=flat-square)](#industrial-hmi-visualizations--features)
[![Zero Backend](https://img.shields.io/badge/Architecture-Zero--Backend_Local--First-f59e0b?style=flat-square)](#architecture--privacy)

> **An open-source, zero-backend Industrial HMI workbench for plastic injection molding and smart manufacturing — featuring a physics-based Scientific Molding first-shot calculator, printable A4 press setup sheets, and 25-defect closed-loop process optimization powered by the [AICraft Injection Process API](https://aicraft4injection.com).**

![AICraft Studio Industrial HMI](./docs/preview-dark.png)

- **Instant Online Workbench (Zero Install)**: **[https://aicraft4injection.com/studio/](https://aicraft4injection.com/studio/)**
- **Free 30-Call Trial API Key (No Credit Card)**: Claim directly inside the Studio modal or at **[https://aicraft4injection.com/#pricing](https://aicraft4injection.com/#pricing)**
- **Single-File Portable HTML (Double-Click to Run)**: Download `AICraft-Studio-Portable.html` from **[Releases](https://github.com/aicraft-industrial/aicraft-injection-molding-studio/releases/latest)**
- **MCP Server for AI Agents (Claude / Cursor / Glama)**: **[aicraft-mcp-server](https://github.com/aicraft-industrial/aicraft-mcp-server)**

---

## Why AICraft Studio?

Most injection molding engineers work at the press controller — not in `curl`, raw JSON payloads, or heavy enterprise suites requiring Java, MySQL, and 180+ master-data fields.

**AICraft Studio** replaces bloated legacy molding systems with a **pure static, Local-First Industrial HMI** that any process engineer can open in seconds:

- **Zero Backend, 100% Local Privacy**: Your machines, molds, polymers, and `T1 → T2 → T3` trial history stay strictly inside your browser's **IndexedDB** (grouped by Job ID with collapsible summary cards and 1-click JSON export/import). Your API key stays in `localStorage` and calls the AICraft calculation engine directly over HTTPS.
- **Interactive Showcase Out of the Box**: Inspect **3 real industrial molds** (*Automotive ABS 2.2 mm*, *Optical PC 1.8 mm*, *Thin-Wall PP 1.0 mm*) with pre-computed `T1 First-Shot` and `T2 Defect Diff` results before configuring an API key.
- **Built-In Commercial Grade & Press Library**: Pre-seeded with **10 quick presets + 168 commercial polymer grades** (SABIC, Covestro, BASF, DuPont, Toray, Chi Mei, Kingfa, etc.) and **5 tonnage presets + 66 commercial injection presses** (`50T–3300T`, Haitian, Engel, Arburg, KraussMaffei, Sumitomo, Fanuc, Nissei) — start from ~15 core fields or expand full 100% engine physics overrides.

---

## Industrial HMI Visualizations & Features

| Module | What You Get |
| :--- | :--- |
| **Screw Stroke & Cushion Map (SVG)** | Real-time technical cross-section showing `MEL` (shot end), multi-stage switch points (`IL0..ILn`), `VPTL` (V/P switch), cushion, suck-back (`DDAM`), swept volume (`cm³`), and physical vs. midpoint status badge. |
| **Barrel, Mold & Hot Runner Thermal** | Horizontal thermal cartridge strip (`BT4 → BT3 → BT2 → BT1 → NT` + Mold Temp), multi-zone Hot Runner manifold/drop schedule (1–16 zones), sequential valve gate timing (`sync / cascade`), and `Δ °C` tuning badges. |
| **Dual-Domain Step Profile Chart** | Stroke-domain filling velocity (`IV`) & pressure ceiling (`IP`), glowing V/P divider, time-domain packing stages (`PP × PT`), cooling block (`CT`), and dashed previous-round overlay. |
| **25-Defect & 4-Objective Closed-Loop Tuning** | Visual chip selector across 4 defect groups, 4 severity levels, defect location (`near_gate / part_body / far_gate`), last-step feedback, 4 optimization objectives (*Defect Elimination, Cycle Reduction, Optical Low-Stress, Material Saving*), quality guardrails, and 6 optional machine readings. |
| **Explainable Physics Whitebox & Trial Contract** | Renders `recommend_thinking` calculation traces, process-window headroom gauges, per-parameter rationale, and controlled-trial verification / immediate-stop / reverse-order rollback SOPs. |
| **Shop-Floor History, A4 Sheet & Dev Tools** | Collapsible **Job ID Trial History** (compact latest-round summary with on-demand round details), A4 **Print Setup Sheet with QA Tolerance Bands**, **Dark HMI / Blueprint Light** dual theme, **6 Languages (`EN / ZH / JA / DE / ES / VI`)**, **MPa / bar** unit switch, and live **cURL / Python / JSON / MCP** export. |

---

## Supported Plastics, Molding Defects & Smart Manufacturing Use Cases

Built for **plastic injection molding process engineers, mold trial (T0/T1/T2) technicians, toolmakers, and Industry 4.0 / IIoT automation builders**:

- **25 Injection Molding Defects Covered (Closed-Loop Troubleshooting)**:
  - *Filling & Venting*: **Short Shot**, **Flash (Burrs)**, **Burn Marks (Gas Traps / Diesel Effect)**, **Jetting**, **Hesitation / Flow Marks**
  - *Surface & Optical Appearance*: **Sink Marks**, **Weld Line (Knit Line)**, **Silver Streaks (Moisture / Splay)**, **Glass Fiber Exposure**, **Gloss Differential**, **Black Specs**, **Color Streaks**, **Delamination (Peeling)**, **Cold Slug**, **Blush / Gate Halo**
  - *Dimensional, Weight & Structural*: **Warpage (Part Deformation)**, **Shrinkage / Underweight**, **Overpacking / Overweight**, **Internal Voids (Vacuum Bubbles)**, **Brittleness / Stress Cracking**
  - *Demolding & Cycle Stability*: **Part Sticking (Cavity / Core)**, **Ejector Pin Marks / Whitening**, **Sprue Sticking**, **Stringing / Drooling**, **Screw Recovery Instability**
- **Engineering Thermoplastics & Elastomers**: Pre-configured melt density, barrel/nozzle thermal windows, and mold temperature profiles for `PP`, `ABS`, `PC`, `PC+ABS`, `PA6` (Nylon 6), `PA66` (Nylon 66 + GF), `POM` (Acetal), `PMMA` (Acrylic), `PBT`, and `PE-HD` (HDPE) — plus custom polymer support.
- **Lightweight MES / SCADA / Excel Setup Sheet Alternative**: Run offline-friendly trial archives on shop-floor HMI terminals without deploying heavy Java/SQL manufacturing execution systems, or export live payloads directly into **Claude, Cursor, n8n, Dify, Coze, and ChatGPT Actions** via [aicraft-mcp-server](https://github.com/aicraft-industrial/aicraft-mcp-server).

---

## Quick Start (4 Zero-Friction Ways)

### 1. Hosted Online (Recommended — 0 Install)
Open **[https://aicraft4injection.com/studio/](https://aicraft4injection.com/studio/)**.
1. Explore the 3 built-in industrial molds and `T1 → T2` defect diffs immediately.
2. Click **"Unlock 30 Free Calls"** → enter your email to claim an instant 30-call trial API key (no card required).
3. Enter your own mold wall thickness, shot weight, and screw diameter → compute physical first-shot settings & tune defects.

### 2. Portable Single-File HTML (Shop-Floor PCs)
Download `AICraft-Studio-Portable.html` from the [Latest Release](https://github.com/aicraft-industrial/aicraft-injection-molding-studio/releases/latest) (or build it yourself with `npm run build:portable`) and double-click it in Chrome or Edge — no Node.js, Docker, or web server needed.

### 3. Docker Self-Hosting (~22 MB Image)
```bash
git clone https://github.com/aicraft-industrial/aicraft-injection-molding-studio.git
cd aicraft-injection-molding-studio
docker build -t aicraft-studio .
docker run -d -p 8080:80 --name aicraft-studio aicraft-studio
```
Open `http://localhost:8080`.

### 4. Local Development (Vue 3 + TypeScript + Tailwind CSS v4)
```bash
git clone https://github.com/aicraft-industrial/aicraft-injection-molding-studio.git
cd aicraft-injection-molding-studio
npm install
npm run dev
```
Open `http://localhost:5173`.

---

## Architecture & Privacy

```text
Browser (Vue 3 + TypeScript + Tailwind CSS v4 + Dexie IndexedDB)
 ├── Local IndexedDB: Machines, Molds, Polymers, Trial History (T1 → T2 → T3)
 ├── Local Storage  : Bearer API Key, Units (MPa/bar), Language (6 Locales), Theme
 └── Direct HTTPS ──▶ https://aicraft4injection.com/v1/*
                       ├── GET  /v1/me          (0 credits — verify key & quota balance)
                       ├── POST /v1/first-shot  (1 credit  — physical first-shot setup)
                       └── POST /v1/optimize    (1 credit  — 25-defect fuzzy optimization)
```

---

## License

Released under the [MIT License](./LICENSE).
