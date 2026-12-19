# AICraft Studio — Calculadora y HMI Open-Source de Moldeo por Inyección y Manufactura

<p align="center">
  <a href="./README.md">English</a> &nbsp;|&nbsp;
  <a href="./README-CN.md">简体中文</a> &nbsp;|&nbsp;
  <a href="./README-JA.md">日本語</a> &nbsp;|&nbsp;
  <a href="./README-DE.md">Deutsch</a> &nbsp;|&nbsp;
  <strong>Español</strong> &nbsp;|&nbsp;
  <a href="./README-VI.md">Tiếng Việt</a>
</p>

[![Studio en Vivo](https://img.shields.io/badge/Live_Studio-aicraft4injection.com%2Fstudio-06b6d4?style=flat-square&logo=googlechrome&logoColor=white)](https://aicraft4injection.com/studio/?lang=es)
[![GitHub Stars](https://img.shields.io/github/stars/aicraft-industrial/aicraft-injection-molding-studio?style=flat-square&logo=github&color=eab308)](https://github.com/aicraft-industrial/aicraft-injection-molding-studio/stargazers)
[![Licencia MIT](https://img.shields.io/badge/License-MIT-10b981?style=flat-square)](./LICENSE)
[![Vue 3](https://img.shields.io/badge/Vue_3-TypeScript-3b82f6?style=flat-square&logo=vuedotjs&logoColor=white)](https://vuejs.org/)
[![6 Idiomas](https://img.shields.io/badge/Idiomas-6_Idiomas-6366f1?style=flat-square)](#visualizaciones-y-funciones-hmi)

> **Un panel HMI industrial de código abierto y sin servidor para moldeo por inyección de plásticos y manufactura inteligente (Industria 4.0) — incluye calculadora física de parámetros de primer disparo (Scientific Molding), hoja de parámetros A4 imprimible y solución de 25 defectos de inyección (tiro corto, rebaba, rechupes, líneas de soldadura, quemaduras, alabeo, ráfagas) mediante la [API AICraft](https://aicraft4injection.com/?lang=es).**

![AICraft Studio Industrial HMI](./docs/preview-dark.png)

- **Uso Online (Sin Instalación)**: **[https://aicraft4injection.com/studio/?lang=es](https://aicraft4injection.com/studio/?lang=es)**
- **30 Llamadas API Gratis (Sin Tarjeta)**: Solicítela dentro de Studio o en **[https://aicraft4injection.com/?lang=es#pricing](https://aicraft4injection.com/?lang=es#pricing)**
- **HTML Portátil de Un Solo Archivo**: Descargue `AICraft-Studio-Portable.html` en **[Releases](https://github.com/aicraft-industrial/aicraft-injection-molding-studio/releases/latest)** y ábralo con doble clic
- **Servidor MCP para Agentes IA (Claude / Cursor / Glama)**: **[aicraft-mcp-server](https://github.com/aicraft-industrial/aicraft-mcp-server)**

---

## ¿Por qué AICraft Studio?

- **Cero Backend y Privacidad 100 % Local**: Sus máquinas, moldes, polímeros e historial `T1 → T2 → T3` se guardan exclusivamente en el **IndexedDB** de su navegador (agrupados por ID de trabajo con resumen plegado por defecto y copia JSON). Su clave API permanece en `localStorage` y se conecta directo por HTTPS.
- **Demostración Interactiva Inmediata**: Incluye 3 moldes industriales reales (*Consola ABS 2.2 mm*, *Lente Óptica PC 1.8 mm*, *Tapa Pared Fina PP 1.0 mm*) con resultados precalculados de `T1` y ajustes `T2`.
- **Catálogo Comercial Integrado (168 Polímeros y 66 Inyectoras)**: Además de preajustes rápidos (~15 campos esenciales), incluye 168 grados comerciales de resina y 66 máquinas de inyección (50T–3300T) con cobertura completa de parámetros físicos.

---

## Visualizaciones y Funciones HMI

| Módulo | Qué Incluye |
| :--- | :--- |
| **Esquema de Carrera de Husillo (SVG)** | Muestra `MEL`, etapas `IL0..ILn`, cambio `VPTL`, cojín, descompresión `DDAM` y volumen barrido `cm³`. |
| **Perfil Térmico de Cilindro y Molde** | Zonas `BT4 → BT1 → NT`, temperatura de molde y colada caliente con deltas `Δ °C`. |
| **Curva Escalonada Inyección / Compactación** | Velocidad `IV` y presión `IP` por carrera, línea `V/P`, mantenimiento `PP × PT`, enfriamiento `CT` y comparación con la ronda anterior. |
| **Optimización de 25 Defectos y 4 Objetivos** | Selector visual con severidad, posición del defecto, 4 objetivos (*Defectos, Ciclo, Óptico, Ahorro*), barreras de calidad y 6 lecturas reales de máquina. |
| **Caja Blanca de Física y Contrato de Prueba** | Traza explicable `recommend_thinking`, márgenes de proceso y protocolo de verificación, parada y reversión segura. |
| **Historial Plegable, Hoja A4 y Dev** | **Historial por ID de trabajo plegado por defecto** (muestra resumen y despliega rondas al hacer clic), **Hoja A4 con tolerancias QA**, tema oscuro/claro, **6 idiomas**, `MPa / bar` y exportación **cURL / Python / JSON / MCP**. |

---

## Inicio Rápido

```bash
# Desarrollo local
git clone https://github.com/aicraft-industrial/aicraft-injection-molding-studio.git
cd aicraft-injection-molding-studio
npm install
npm run dev

# Autoalojamiento Docker (~22 MB)
docker build -t aicraft-studio .
docker run -d -p 8080:80 --name aicraft-studio aicraft-studio
```

---

## Licencia

Distribuido bajo la [Licencia MIT](./LICENSE).
