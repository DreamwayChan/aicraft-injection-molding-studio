<script setup lang="ts">
import { computed } from 'vue'
import type { EngineResponse } from '../../types/aicraft'
import { useI18n } from '../../i18n'

const props = defineProps<{
  response: EngineResponse
  maxStrokeMm?: number
  screwDiameterMm?: number
  previousParams?: Record<string, number>
}>()

const { t, locale } = useI18n()

function getNum(key: string): number | undefined {
  const fromParam = props.response.parameters.find((p) => p.key === key)?.value
  if (typeof fromParam === 'number' && !Number.isNaN(fromParam)) return fromParam
  const fromData = props.response.data?.[key]
  if (typeof fromData === 'number' && !Number.isNaN(fromData)) return fromData
  return undefined
}

const mel = computed(() => getNum('MEL') ?? getNum('ML0') ?? 75)
const vptl = computed(() => getNum('VPTL') ?? 15)
const ddam = computed(() => getNum('DDAM') ?? 0)
const ml0 = computed(() => getNum('ML0') ?? Math.max(0, Number((mel.value - ddam.value).toFixed(1))))

const isMidpointWarning = computed(() =>
  (props.response.summary || '').toUpperCase().includes('MIDPOINTS'),
)

const stageEnds = computed(() => {
  const rows: { idx: number; key: string; pos: number; vel?: number }[] = []
  for (let i = 0; i < 6; i++) {
    const pos = getNum(`IL${i}`)
    if (pos !== undefined) {
      rows.push({ idx: i, key: `IL${i}`, pos, vel: getNum(`IV${i}`) })
    }
  }
  return rows.sort((a, b) => b.pos - a.pos)
})

const scaleMax = computed(() => {
  const cap = props.maxStrokeMm && props.maxStrokeMm > mel.value ? props.maxStrokeMm : mel.value * 1.25
  return Math.max(cap, mel.value + 15, 60)
})

// Map millimeter position (0 = nozzle tip on left, scaleMax = back of barrel on right) -> SVG X (52..668)
const X_LEFT = 64
const X_RIGHT = 676
const X_SPAN = X_RIGHT - X_LEFT

function xOf(mm: number): number {
  const clamped = Math.max(0, Math.min(scaleMax.value, mm))
  return Number((X_LEFT + (clamped / scaleMax.value) * X_SPAN).toFixed(1))
}

const fillStroke = computed(() => Math.max(0, Number((ml0.value - vptl.value).toFixed(1))))

const shotVolumeCm3 = computed(() => {
  if (!props.screwDiameterMm || props.screwDiameterMm <= 0) return null
  const rCm = props.screwDiameterMm / 20
  const areaCm2 = Math.PI * rCm * rCm
  const strokeCm = fillStroke.value / 10
  return Number((areaCm2 * strokeCm).toFixed(1))
})

const melDelta = computed(() => {
  const prev = props.previousParams?.MEL
  if (typeof prev !== 'number') return null
  const diff = Number((mel.value - prev).toFixed(1))
  return Math.abs(diff) >= 0.05 ? diff : null
})

const vptlDelta = computed(() => {
  const prev = props.previousParams?.VPTL
  if (typeof prev !== 'number') return null
  const diff = Number((vptl.value - prev).toFixed(1))
  return Math.abs(diff) >= 0.05 ? diff : null
})

const ticks = computed(() => {
  const max = scaleMax.value
  const step = max > 220 ? 50 : max > 120 ? 30 : 20
  const list: number[] = []
  for (let v = 0; v <= max; v += step) {
    list.push(v)
  }
  return list
})
</script>

<template>
  <div class="hmi-panel p-4">
    <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
      <div class="flex items-center gap-2">
        <span class="inline-block w-2 h-2 rounded-full bg-cyan-400"></span>
        <h3 class="text-xs font-semibold uppercase tracking-wider text-[var(--hmi-text-muted)]">
          {{ t('screwSchematicTitle') }}
        </h3>
      </div>
      <div class="flex flex-wrap items-center gap-2 text-[11px] font-mono-num">
        <span
          v-if="!isMidpointWarning"
          class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded border border-emerald-500/30 bg-emerald-500/10 text-emerald-500 dark:text-emerald-400 font-medium"
        >
          <span class="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
          {{ t('physicalModeBadge') }}
        </span>
        <span
          v-else
          class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded border border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-400 font-medium"
        >
          <span class="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
          {{ t('midpointModeBadge') }}
        </span>
        <span
          v-if="shotVolumeCm3 !== null"
          class="px-2 py-0.5 rounded bg-[var(--hmi-surface-2)] border border-[var(--hmi-border)] text-[var(--hmi-text-muted)]"
        >
          {{ locale === 'zh' ? '扫掠容积' : 'Swept Vol' }}:
          <strong class="text-[var(--hmi-text)]">{{ shotVolumeCm3 }} cm³</strong>
        </span>
      </div>
    </div>

    <!-- Interactive Technical Screw Schematic -->
    <div class="w-full overflow-x-auto">
      <svg
        viewBox="0 0 720 148"
        class="w-full min-w-[540px] h-auto select-none"
        role="img"
        aria-label="Injection screw stroke schematic"
      >
        <defs>
          <linearGradient id="meltFillGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#06b6d4" stop-opacity="0.34" />
            <stop offset="100%" stop-color="#2563eb" stop-opacity="0.18" />
          </linearGradient>
          <pattern id="suckbackHatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="6" stroke="#f59e0b" stroke-width="1.6" stroke-opacity="0.55" />
          </pattern>
          <pattern id="screwFlight" width="16" height="16" patternUnits="userSpaceOnUse">
            <path d="M0 16 L8 0 L12 0 L4 16 Z" fill="currentColor" opacity="0.18" />
          </pattern>
        </defs>

        <!-- Nozzle tip silhouette on left -->
        <path
          d="M 18 68 L 44 58 L 64 58 L 64 98 L 44 98 L 18 88 Z"
          fill="currentColor"
          fill-opacity="0.08"
          stroke="currentColor"
          stroke-opacity="0.35"
          stroke-width="1.5"
        />
        <text x="36" y="81" text-anchor="middle" font-size="8.5" class="fill-[var(--hmi-text-soft)] font-mono-num">
          NOZ
        </text>

        <!-- Barrel Outer Wall -->
        <rect
          :x="X_LEFT"
          y="54"
          :width="X_SPAN"
          height="48"
          rx="3"
          fill="currentColor"
          fill-opacity="0.04"
          stroke="currentColor"
          stroke-opacity="0.32"
          stroke-width="1.5"
        />

        <!-- Cushion Zone: 0 -> VPTL -->
        <rect
          :x="X_LEFT + 1"
          y="55"
          :width="Math.max(2, xOf(vptl) - X_LEFT - 1)"
          height="46"
          fill="#10b981"
          fill-opacity="0.24"
        />

        <!-- Active Fill Stroke Zone: VPTL -> ML0 -->
        <rect
          :x="xOf(vptl)"
          y="55"
          :width="Math.max(2, xOf(ml0) - xOf(vptl))"
          height="46"
          fill="url(#meltFillGrad)"
        />

        <!-- Suck-Back Zone: ML0 -> MEL -->
        <rect
          v-if="ddam > 0"
          :x="xOf(ml0)"
          y="55"
          :width="Math.max(2, xOf(mel) - xOf(ml0))"
          height="46"
          fill="url(#suckbackHatch)"
        />

        <!-- Screw Body (behind MEL to right end of barrel) -->
        <g>
          <polygon
            :points="`${xOf(mel) - 8},78 ${xOf(mel)},62 ${X_RIGHT - 1},62 ${X_RIGHT - 1},94 ${xOf(mel)},94`"
            fill="currentColor"
            fill-opacity="0.14"
            stroke="currentColor"
            stroke-opacity="0.45"
            stroke-width="1.2"
          />
          <rect
            :x="xOf(mel)"
            y="62"
            :width="Math.max(0, X_RIGHT - 1 - xOf(mel))"
            height="32"
            fill="url(#screwFlight)"
          />
        </g>

        <!-- Injection stage switch markers (IL0, IL1, ...) -->
        <g v-for="st in stageEnds" :key="st.key">
          <line
            v-if="Math.abs(st.pos - vptl) > 1.2 && Math.abs(st.pos - mel) > 1.2"
            :x1="xOf(st.pos)"
            y1="54"
            :x2="xOf(st.pos)"
            y2="102"
            stroke="#06b6d4"
            stroke-dasharray="3 2"
            stroke-width="1.3"
          />
          <text
            v-if="Math.abs(st.pos - vptl) > 2.5 && Math.abs(st.pos - mel) > 2.5"
            :x="xOf(st.pos)"
            y="47"
            text-anchor="middle"
            font-size="9.5"
            class="fill-cyan-500 dark:fill-cyan-400 font-mono-num font-semibold"
          >
            {{ st.key }}:{{ st.pos }}
          </text>
        </g>

        <!-- VPTL vertical indicator -->
        <line
          :x1="xOf(vptl)"
          y1="26"
          :x2="xOf(vptl)"
          y2="112"
          stroke="#10b981"
          stroke-width="2"
        />
        <circle :cx="xOf(vptl)" cy="54" r="3.5" fill="#10b981" />
        <text
          :x="Math.max(X_LEFT + 28, xOf(vptl))"
          y="20"
          text-anchor="middle"
          font-size="10.5"
          class="fill-emerald-600 dark:fill-emerald-400 font-mono-num font-bold"
        >
          VPTL {{ vptl }}mm
        </text>

        <!-- MEL vertical indicator -->
        <line
          :x1="xOf(mel)"
          y1="26"
          :x2="xOf(mel)"
          y2="112"
          stroke="#f59e0b"
          stroke-width="2"
        />
        <circle :cx="xOf(mel)" cy="54" r="3.5" fill="#f59e0b" />
        <text
          :x="Math.min(X_RIGHT - 34, xOf(mel))"
          y="20"
          text-anchor="middle"
          font-size="10.5"
          class="fill-amber-600 dark:fill-amber-400 font-mono-num font-bold"
        >
          MEL {{ mel }}mm
        </text>

        <!-- In-barrel zone labels -->
        <text
          v-if="xOf(ml0) - xOf(vptl) > 70"
          :x="(xOf(vptl) + xOf(ml0)) / 2"
          y="82"
          text-anchor="middle"
          font-size="10.5"
          class="fill-cyan-700 dark:fill-cyan-200 font-mono-num font-semibold"
        >
          {{ locale === 'zh' ? '充填行程' : 'FILL STROKE' }} {{ fillStroke }} mm
        </text>

        <!-- Ruler Axis -->
        <line
          :x1="X_LEFT"
          y1="118"
          :x2="X_RIGHT"
          y2="118"
          stroke="currentColor"
          stroke-opacity="0.28"
          stroke-width="1"
        />
        <g v-for="tk in ticks" :key="tk">
          <line
            :x1="xOf(tk)"
            y1="115"
            :x2="xOf(tk)"
            y2="122"
            stroke="currentColor"
            stroke-opacity="0.4"
            stroke-width="1"
          />
          <text
            :x="xOf(tk)"
            y="135"
            text-anchor="middle"
            font-size="9.5"
            class="fill-[var(--hmi-text-soft)] font-mono-num"
          >
            {{ tk }}
          </text>
        </g>
        <text
          :x="X_RIGHT + 10"
          y="135"
          font-size="9.5"
          class="fill-[var(--hmi-text-soft)] font-mono-num"
        >
          mm
        </text>
      </svg>
    </div>

    <!-- Bottom Telemetry Strip -->
    <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-2 pt-2.5 border-t border-[var(--hmi-border)] text-xs font-mono-num">
      <div class="flex items-center justify-between px-2.5 py-1.5 rounded bg-[var(--hmi-surface-2)]">
        <span class="text-[var(--hmi-text-soft)]">{{ locale === 'zh' ? '储料终点 MEL' : 'Shot MEL' }}</span>
        <span class="font-bold text-amber-500">
          {{ mel }} mm
          <span v-if="melDelta !== null" class="ml-1 text-[10px]" :class="melDelta > 0 ? 'text-emerald-400' : 'text-rose-400'">
            ({{ melDelta > 0 ? '+' : '' }}{{ melDelta }})
          </span>
        </span>
      </div>
      <div class="flex items-center justify-between px-2.5 py-1.5 rounded bg-[var(--hmi-surface-2)]">
        <span class="text-[var(--hmi-text-soft)]">{{ locale === 'zh' ? 'V/P 切换' : 'V/P Switch' }}</span>
        <span class="font-bold text-emerald-500">
          {{ vptl }} mm
          <span v-if="vptlDelta !== null" class="ml-1 text-[10px]" :class="vptlDelta > 0 ? 'text-emerald-400' : 'text-rose-400'">
            ({{ vptlDelta > 0 ? '+' : '' }}{{ vptlDelta }})
          </span>
        </span>
      </div>
      <div class="flex items-center justify-between px-2.5 py-1.5 rounded bg-[var(--hmi-surface-2)]">
        <span class="text-[var(--hmi-text-soft)]">{{ locale === 'zh' ? '有效充填' : 'Fill Stroke' }}</span>
        <span class="font-bold text-cyan-500">{{ fillStroke }} mm</span>
      </div>
      <div class="flex items-center justify-between px-2.5 py-1.5 rounded bg-[var(--hmi-surface-2)]">
        <span class="text-[var(--hmi-text-soft)]">{{ locale === 'zh' ? '储后松退' : 'Suck-Back' }}</span>
        <span class="font-bold text-[var(--hmi-text)]">{{ ddam }} mm</span>
      </div>
    </div>
  </div>
</template>
