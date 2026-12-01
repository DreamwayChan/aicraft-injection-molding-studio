<script setup lang="ts">
import { computed } from 'vue'
import type { EngineResponse } from '../../types/aicraft'
import { useI18n } from '../../i18n'

const props = defineProps<{
  response: EngineResponse
  pressureUnit: string
  previousParams?: Record<string, number>
}>()

const { t, locale } = useI18n()

function getVal(source: Record<string, unknown> | undefined, key: string): number | undefined {
  if (!source) return undefined
  const v = source[key]
  return typeof v === 'number' && !Number.isNaN(v) ? v : undefined
}

const currentFlat = computed<Record<string, number>>(() => {
  const m: Record<string, number> = {}
  for (const [k, v] of Object.entries(props.response.data || {})) {
    if (typeof v === 'number') m[k] = v
  }
  for (const p of props.response.parameters || []) {
    if (typeof p.value === 'number') m[p.key] = p.value
  }
  return m
})

interface InjStage {
  idx: number
  iv: number
  ip: number
  il?: number
}

interface HoldStage {
  idx: number
  pp: number
  pt: number
}

function extractInjStages(flat: Record<string, number>): InjStage[] {
  const list: InjStage[] = []
  for (let i = 0; i < 6; i++) {
    const iv = getVal(flat, `IV${i}`)
    const ip = getVal(flat, `IP${i}`)
    const il = getVal(flat, `IL${i}`)
    if (iv !== undefined || ip !== undefined) {
      list.push({ idx: i, iv: iv ?? 0, ip: ip ?? 0, il })
    }
  }
  return list
}

function extractHoldStages(flat: Record<string, number>): HoldStage[] {
  const list: HoldStage[] = []
  for (let i = 0; i < 5; i++) {
    const pp = getVal(flat, `PP${i}`)
    const pt = getVal(flat, `PT${i}`)
    if (pp !== undefined && (pt === undefined || pt > 0)) {
      list.push({ idx: i, pp, pt: pt ?? 2.0 })
    }
  }
  return list
}

const injStages = computed(() => extractInjStages(currentFlat.value))
const prevInjStages = computed(() =>
  props.previousParams ? extractInjStages(props.previousParams) : [],
)
const holdStages = computed(() => extractHoldStages(currentFlat.value))
const ct = computed(() => currentFlat.value.CT ?? 10)
const it = computed(() => currentFlat.value.IT ?? 2)

// Chart geometry
const W = 720
const H = 200
const PAD_L = 44
const PAD_R = 16
const PAD_T = 26
const PAD_B = 34
const PLOT_H = H - PAD_T - PAD_B
const VP_X = 438 // Divider between stroke-based Injection and time-based Packing
const INJ_W = VP_X - PAD_L
const HOLD_START = VP_X + 10
const HOLD_W = W - PAD_R - HOLD_START - 64 // Leave 64px for Cooling block

const maxY = computed(() => {
  const vals = [
    ...injStages.value.flatMap((s) => [s.iv, s.ip]),
    ...prevInjStages.value.flatMap((s) => [s.iv, s.ip]),
    ...holdStages.value.map((s) => s.pp),
    100,
  ]
  return Math.ceil((Math.max(...vals) * 1.15) / 10) * 10
})

function yOf(val: number): number {
  const ratio = Math.max(0, Math.min(1, val / maxY.value))
  return Number((PAD_T + PLOT_H * (1 - ratio)).toFixed(1))
}

function buildStepPath(stages: InjStage[], field: 'iv' | 'ip'): { line: string; area: string; points: { x: number; y: number; val: number; label: string }[] } {
  if (!stages.length) return { line: '', area: '', points: [] }
  const segW = INJ_W / stages.length
  const cmds: string[] = []
  const points: { x: number; y: number; val: number; label: string }[] = []

  stages.forEach((st, i) => {
    const x1 = Number((PAD_L + i * segW).toFixed(1))
    const x2 = Number((PAD_L + (i + 1) * segW).toFixed(1))
    const y = yOf(st[field])
    if (i === 0) {
      cmds.push(`M ${x1} ${y}`)
    } else {
      cmds.push(`L ${x1} ${y}`)
    }
    cmds.push(`L ${x2} ${y}`)
    points.push({ x: Number(((x1 + x2) / 2).toFixed(1)), y, val: st[field], label: `S${i + 1}` })
  })

  const line = cmds.join(' ')
  const bottomY = PAD_T + PLOT_H
  const area = `${line} L ${VP_X} ${bottomY} L ${PAD_L} ${bottomY} Z`
  return { line, area, points }
}

const ivGeom = computed(() => buildStepPath(injStages.value, 'iv'))
const ipGeom = computed(() => buildStepPath(injStages.value, 'ip'))
const prevIvGeom = computed(() => buildStepPath(prevInjStages.value, 'iv'))

const holdGeom = computed(() => {
  if (!holdStages.value.length) return { line: '', area: '', points: [] }
  const totalPt = Math.max(0.5, holdStages.value.reduce((a, b) => a + b.pt, 0))
  let curX = HOLD_START
  const cmds: string[] = []
  const points: { x: number; y: number; pp: number; pt: number; label: string }[] = []

  holdStages.value.forEach((st, i) => {
    const w = (st.pt / totalPt) * HOLD_W
    const x1 = Number(curX.toFixed(1))
    const x2 = Number((curX + w).toFixed(1))
    const y = yOf(st.pp)
    if (i === 0) cmds.push(`M ${x1} ${y}`)
    else cmds.push(`L ${x1} ${y}`)
    cmds.push(`L ${x2} ${y}`)
    points.push({ x: Number(((x1 + x2) / 2).toFixed(1)), y, pp: st.pp, pt: st.pt, label: `H${i + 1}` })
    curX += w
  })

  const line = cmds.join(' ')
  const bottomY = PAD_T + PLOT_H
  const area = `${line} L ${Number(curX.toFixed(1))} ${bottomY} L ${HOLD_START} ${bottomY} Z`
  return { line, area, points }
})

const yTicks = computed(() => {
  const m = maxY.value
  return [0, Math.round(m * 0.25), Math.round(m * 0.5), Math.round(m * 0.75), m]
})

const totalPackTime = computed(() =>
  Number(holdStages.value.reduce((a, b) => a + b.pt, 0).toFixed(1)),
)
</script>

<template>
  <div class="hmi-panel p-4">
    <div class="flex flex-wrap items-center justify-between gap-2 mb-2.5">
      <div class="flex items-center gap-2">
        <span class="inline-block w-2 h-2 rounded-full bg-blue-400"></span>
        <h3 class="text-xs font-semibold uppercase tracking-wider text-[var(--hmi-text-muted)]">
          {{ t('stepChartTitle') }}
        </h3>
      </div>

      <!-- Legend -->
      <div class="flex flex-wrap items-center gap-3 text-[11px] font-mono-num text-[var(--hmi-text-muted)]">
        <span class="inline-flex items-center gap-1.5">
          <span class="w-3 h-0.5 bg-cyan-400 inline-block"></span>
          {{ locale === 'zh' ? '射速 IV (mm/s)' : 'Velocity IV (mm/s)' }}
        </span>
        <span class="inline-flex items-center gap-1.5">
          <span class="w-3 h-0.5 border-t-2 border-dashed border-amber-400 inline-block"></span>
          {{ locale === 'zh' ? `射压 IP (${pressureUnit})` : `Pressure IP (${pressureUnit})` }}
        </span>
        <span class="inline-flex items-center gap-1.5">
          <span class="w-3 h-0.5 bg-indigo-400 inline-block"></span>
          {{ locale === 'zh' ? `保压 PP (${pressureUnit})` : `Packing PP (${pressureUnit})` }}
        </span>
        <span v-if="prevInjStages.length" class="inline-flex items-center gap-1.5 opacity-75">
          <span class="w-3 h-0.5 border-t border-dotted border-slate-400 inline-block"></span>
          {{ locale === 'zh' ? '上轮基线' : 'Prev Round' }}
        </span>
      </div>
    </div>

    <div class="w-full overflow-x-auto">
      <svg viewBox="0 0 720 200" class="w-full min-w-[540px] h-auto select-none">
        <defs>
          <linearGradient id="ivArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#06b6d4" stop-opacity="0.28" />
            <stop offset="100%" stop-color="#06b6d4" stop-opacity="0.02" />
          </linearGradient>
          <linearGradient id="ppArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#6366f1" stop-opacity="0.32" />
            <stop offset="100%" stop-color="#6366f1" stop-opacity="0.03" />
          </linearGradient>
        </defs>

        <!-- Horizontal Grid Lines -->
        <g v-for="yt in yTicks" :key="yt">
          <line
            :x1="PAD_L"
            :y1="yOf(yt)"
            :x2="W - PAD_R"
            :y2="yOf(yt)"
            stroke="currentColor"
            stroke-opacity="0.09"
            stroke-width="1"
          />
          <text
            :x="PAD_L - 8"
            :y="yOf(yt) + 3.5"
            text-anchor="end"
            font-size="9.5"
            class="fill-[var(--hmi-text-soft)] font-mono-num"
          >
            {{ yt }}
          </text>
        </g>

        <!-- Domain Headers -->
        <text :x="PAD_L + 4" y="14" font-size="9.5" class="fill-cyan-500 dark:fill-cyan-400 font-mono-num font-semibold">
          {{ t('injectionDomain') }} · IT {{ it }}s
        </text>
        <text :x="HOLD_START + 2" y="14" font-size="9.5" class="fill-indigo-500 dark:fill-indigo-400 font-mono-num font-semibold">
          {{ t('packingDomain') }} · {{ totalPackTime }}s
        </text>

        <!-- Previous round ghost IV line -->
        <path
          v-if="prevIvGeom.line"
          :d="prevIvGeom.line"
          fill="none"
          stroke="#94a3b8"
          stroke-width="1.4"
          stroke-dasharray="3 3"
          opacity="0.65"
        />

        <!-- Injection Velocity Area & Step Line -->
        <path v-if="ivGeom.area" :d="ivGeom.area" fill="url(#ivArea)" />
        <path
          v-if="ivGeom.line"
          :d="ivGeom.line"
          fill="none"
          stroke="#06b6d4"
          stroke-width="2.4"
        />

        <!-- Injection Pressure Ceiling Step Line -->
        <path
          v-if="ipGeom.line"
          :d="ipGeom.line"
          fill="none"
          stroke="#f59e0b"
          stroke-width="1.8"
          stroke-dasharray="5 3"
        />

        <!-- Injection Data Callouts -->
        <g v-for="(pt, idx) in ivGeom.points" :key="`iv-${idx}`">
          <circle :cx="pt.x" :cy="pt.y" r="3" fill="#06b6d4" />
          <text
            :x="pt.x"
            :y="Math.max(PAD_T + 10, pt.y - 7)"
            text-anchor="middle"
            font-size="10"
            class="fill-cyan-600 dark:fill-cyan-300 font-mono-num font-bold"
          >
            {{ pt.val }}
          </text>
          <text
            :x="pt.x"
            :y="H - 12"
            text-anchor="middle"
            font-size="9.5"
            class="fill-[var(--hmi-text-soft)] font-mono-num"
          >
            {{ pt.label }}
            <tspan v-if="injStages[idx]?.il !== undefined"> ({{ injStages[idx].il }}mm)</tspan>
          </text>
        </g>

        <g v-for="(pt, idx) in ipGeom.points" :key="`ip-${idx}`">
          <text
            :x="pt.x"
            :y="Math.max(PAD_T + 10, pt.y - 6)"
            text-anchor="middle"
            font-size="9.5"
            class="fill-amber-600 dark:fill-amber-400 font-mono-num font-semibold"
          >
            {{ pt.val }}
          </text>
        </g>

        <!-- V/P Transfer Divider -->
        <line
          :x1="VP_X"
          :y1="PAD_T - 4"
          :x2="VP_X"
          :y2="PAD_T + PLOT_H"
          stroke="#10b981"
          stroke-width="2"
          stroke-dasharray="4 2"
        />
        <rect :x="VP_X - 18" :y="PAD_T + PLOT_H + 5" width="36" height="16" rx="3" fill="#10b981" fill-opacity="0.18" />
        <text
          :x="VP_X"
          :y="PAD_T + PLOT_H + 16"
          text-anchor="middle"
          font-size="9.5"
          class="fill-emerald-600 dark:fill-emerald-400 font-mono-num font-bold"
        >
          V/P
        </text>

        <!-- Packing Area & Step Line -->
        <path v-if="holdGeom.area" :d="holdGeom.area" fill="url(#ppArea)" />
        <path
          v-if="holdGeom.line"
          :d="holdGeom.line"
          fill="none"
          stroke="#6366f1"
          stroke-width="2.4"
        />
        <g v-for="(pt, idx) in holdGeom.points" :key="`pp-${idx}`">
          <circle :cx="pt.x" :cy="pt.y" r="3" fill="#6366f1" />
          <text
            :x="pt.x"
            :y="Math.max(PAD_T + 10, pt.y - 7)"
            text-anchor="middle"
            font-size="10"
            class="fill-indigo-600 dark:fill-indigo-300 font-mono-num font-bold"
          >
            {{ pt.pp }}
          </text>
          <text
            :x="pt.x"
            :y="H - 12"
            text-anchor="middle"
            font-size="9.5"
            class="fill-[var(--hmi-text-soft)] font-mono-num"
          >
            {{ pt.pt }}s
          </text>
        </g>

        <!-- Cooling Block -->
        <g>
          <rect
            :x="W - PAD_R - 56"
            :y="PAD_T + 14"
            width="54"
            :height="PLOT_H - 14"
            rx="4"
            fill="#0ea5e9"
            fill-opacity="0.1"
            stroke="#0ea5e9"
            stroke-opacity="0.35"
            stroke-dasharray="3 2"
          />
          <text
            :x="W - PAD_R - 29"
            :y="PAD_T + PLOT_H / 2"
            text-anchor="middle"
            font-size="9.5"
            class="fill-sky-600 dark:fill-sky-300 font-mono-num font-semibold"
          >
            COOL
          </text>
          <text
            :x="W - PAD_R - 29"
            :y="PAD_T + PLOT_H / 2 + 16"
            text-anchor="middle"
            font-size="11.5"
            class="fill-[var(--hmi-text)] font-mono-num font-bold"
          >
            {{ ct }}s
          </text>
        </g>
      </svg>
    </div>
  </div>
</template>
