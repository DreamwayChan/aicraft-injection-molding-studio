# AICraft Studio — Open-Source Spritzguss-Rechner & Industrie-4.0-HMI

<p align="center">
  <a href="./README.md">English</a> &nbsp;|&nbsp;
  <a href="./README-CN.md">简体中文</a> &nbsp;|&nbsp;
  <a href="./README-JA.md">日本語</a> &nbsp;|&nbsp;
  <strong>Deutsch</strong> &nbsp;|&nbsp;
  <a href="./README-ES.md">Español</a> &nbsp;|&nbsp;
  <a href="./README-VI.md">Tiếng Việt</a>
</p>

[![Live Studio](https://img.shields.io/badge/Live_Studio-aicraft4injection.com%2Fstudio-06b6d4?style=flat-square&logo=googlechrome&logoColor=white)](https://aicraft4injection.com/studio/?lang=de)
[![GitHub Stars](https://img.shields.io/github/stars/aicraft-industrial/aicraft-injection-molding-studio?style=flat-square&logo=github&color=eab308)](https://github.com/aicraft-industrial/aicraft-injection-molding-studio/stargazers)
[![MIT License](https://img.shields.io/badge/License-MIT-10b981?style=flat-square)](./LICENSE)
[![Vue 3](https://img.shields.io/badge/Vue_3-TypeScript-3b82f6?style=flat-square&logo=vuedotjs&logoColor=white)](https://vuejs.org/)
[![6 Sprachen](https://img.shields.io/badge/Sprachen-6_Fertigungssprachen-6366f1?style=flat-square)](#funktionen--hmi-visualisierungen)

> **Eine schlanke, serverlose Open-Source-Industrie-HMI für Kunststoff-Spritzguss und Smart Manufacturing — mit physikalischem Erstschuss-Parameterrechner (Scientific Molding), druckbarem A4-Einrichtedatenblatt und geschlossener 25-Spritzgießfehler-Optimierung (Kurzschuss, Grat/Überspritzen, Einfallstellen, Bindenähte, Brenner/Dieseleffekt, Verzug, Schlieren) über die [AICraft Injection Process API](https://aicraft4injection.com/?lang=de).**

![AICraft Studio Industrial HMI](./docs/preview-dark.png)

- **Sofort online nutzen (ohne Installation)**: **[https://aicraft4injection.com/studio/?lang=de](https://aicraft4injection.com/studio/?lang=de)**
- **30 Gratis-API-Aufrufe (ohne Kreditkarte)**: Direkt im Studio-Dialog oder unter **[https://aicraft4injection.com/?lang=de#pricing](https://aicraft4injection.com/?lang=de#pricing)** anfordern
- **Portable Einzeldatei-HTML (für Hallen-PCs)**: `AICraft-Studio-Portable.html` unter **[Releases](https://github.com/aicraft-industrial/aicraft-injection-molding-studio/releases/latest)** herunterladen
- **MCP-Server für KI-Agenten**: **[aicraft-mcp-server](https://github.com/aicraft-industrial/aicraft-mcp-server)**

---

## Warum AICraft Studio?

- **Zero-Backend & 100 % lokaler Datenschutz**: Maschinen, Werkzeuge, Kunststoffe und die gesamte `T1 → T2 → T3`-Versuchshistorie bleiben lokal in der **IndexedDB** Ihres Browsers (kompakt gruppiert und standardmäßig eingeklappt nach Auftrags-ID, inkl. JSON-Export/-Import). Ihr API-Key verbleibt im `localStorage` und kommuniziert direkt mit AICraft über HTTPS.
- **Sofortige Demo-Fälle ohne API-Key**: 3 reale Industriewerkzeuge (*Auto-Konsole ABS 2,2 mm*, *Optische Linse PC 1,8 mm*, *Dünnwand-Deckel PP 1,0 mm*) mit vorberechneten `T1`-Erstschuss- und `T2`-Fehlerkorrektur-Diffs.
- **Integrierter Handelskatalog (168 Kunststoffe & 66 Maschinen)**: Neben Schnellvorlagen stehen 168 handelsübliche Polymer-Typen und 66 Spritzgießmaschinen (50 t–3300 t) bereit — von ~15 Kernfeldern bis zu vollständigen Physik-Overrides.

---

## Funktionen & HMI-Visualisierungen

| Modul | Funktionsumfang |
| :--- | :--- |
| **Schneckenweg- & Polster-Schema (SVG)** | Zeigt Dosierende `MEL`, Stufenumschaltpunkte `IL0..ILn`, V/P-Umschaltpunkt `VPTL`, Massepolster, Dekompression `DDAM` und Hubvolumen `cm³`. |
| **Zylinder- & Werkzeug-Temperaturprofil** | Zonen-Heizbanddarstellung (`BT4 → BT1 → NT` + Werkzeug / Heißkanal) mit `Δ °C`-Änderungsmarkierungen. |
| **Einspritz- & Nachdruck-Stufenkurve** | Wegabhängige Einspritzgeschwindigkeit `IV` & Druckbegrenzung `IP`, V/P-Linie, zeitabhängiger Nachdruck `PP × PT`, Kühlzeit `CT` und Vorrunden-Vergleich. |
| **25-Fehler- & 4-Ziel-Optimierung** | Fehler-Chips mit Schweregrad & Fehlerposition (angussnah/Mitte/angussfern), 4 Optimierungsziele, Qualitäts-Leitplanken und 6 optionale Ist-Messwerte. |
| **Physik-Whitebox & Musterungsvertrag** | Nachvollziehbare `recommend_thinking`-Schritte, Prozessfenster-Reserven sowie Prüf-, Stopp- und Rollback-Vorgaben. |
| **Praxis-Verlauf, A4-Blatt & Dev-Tools** | Einklappbarer **Versuchsverlauf nach Auftrags-ID** (Kurzübersicht standardmäßig, Details auf Klick), **A4-Einrichtedatenblatt inkl. QA-Toleranzen**, Dark/Light-Theme, **6 Sprachen**, `MPa / bar` und **cURL / Python / JSON / MCP**-Export. |

---

## Schnellstart

```bash
# Lokale Entwicklung
git clone https://github.com/aicraft-industrial/aicraft-injection-molding-studio.git
cd aicraft-injection-molding-studio
npm install
npm run dev

# Docker Self-Hosting (~22 MB Image)
docker build -t aicraft-studio .
docker run -d -p 8080:80 --name aicraft-studio aicraft-studio
```

---

## Lizenz

Veröffentlicht unter der [MIT-Lizenz](./LICENSE).
