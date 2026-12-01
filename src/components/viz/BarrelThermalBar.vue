<script setup lang="ts">
import { computed } from 'vue'
import type { EngineResponse } from '../../types/aicraft'
import { useI18n } from '../../i18n'

const props = defineProps<{
  response: EngineResponse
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

interface ThermalZone {
  key: string
  label: string
  value: number
  delta: number | null
  kind: 'barrel' | 'nozzle' | 'mold' | 'hotrunner'
}

const barrelZones = computed<ThermalZone[]>(() => {
  const zones: ThermalZone[] = []
  // Feed throat (BT4) -> Metering (BT1) -> Nozzle (NT)
  for (let i = 4; i >= 1; i--) {
    const key = `BT${i}`
    const val = getNum(key)
    if (val !== undefined) {
      const prev = props.previousParams?.[key]
      const delta = typeof prev === 'number' && Math.abs(val - prev) >= 0.1 ? Number((val - prev).toFixed(1)) : null
      zones.push({
        key,
        label: locale.value === 'zh' ? `${i}段` : `Z${i}`,
        value: val,
        delta,
        kind: 'barrel',
      })
    }
  }
  const nt = getNum('NT')
  if (nt !== undefined) {
    const prev = props.previousParams?.NT
    const delta = typeof prev === 'number' && Math.abs(nt - prev) >= 0.1 ? Number((nt - prev).toFixed(1)) : null
    zones.push({
      key: 'NT',
      label: locale.value === 'zh' ? '喷嘴' : 'NOZZLE',
      value: nt,
      delta,
      kind: 'nozzle',
    })
  }
  return zones
})

const moldTemp = computed<ThermalZone | null>(() => {
  const key = getNum('mold_temp') !== undefined ? 'mold_temp' : 'mold_temp_front'
  const val = getNum(key)
  if (val === undefined) return null
  const prev = props.previousParams?.[key]
  const delta = typeof prev === 'number' && Math.abs(val - prev) >= 0.1 ? Number((val - prev).toFixed(1)) : null
  return {
    key,
    label: locale.value === 'zh' ? '模具温度' : 'MOLD TEMP',
    value: val,
    delta,
    kind: 'mold',
  }
})

const hotRunnerTemp = computed<ThermalZone | null>(() => {
  const val = getNum('hot_runner_temperature')
  if (val === undefined) return null
  const prev = props.previousParams?.hot_runner_temperature
  const delta = typeof prev === 'number' && Math.abs(val - prev) >= 0.1 ? Number((val - prev).toFixed(1)) : null
  return {
    key: 'hot_runner_temperature',
    label: locale.value === 'zh' ? '热流道' : 'HOT RUNNER',
    value: val,
    delta,
    kind: 'hotrunner',
  }
})

function heatColor(temp: number, kind: ThermalZone['kind']): string {
  if (kind === 'mold') return 'from-cyan-500/20 to-teal-500/10 border-cyan-500/35 text-cyan-500 dark:text-cyan-300'
  if (temp >= 285) return 'from-rose-500/25 to-red-600/15 border-rose-500/40 text-rose-500 dark:text-rose-300'
  if (temp >= 245) return 'from-orange-500/25 to-amber-500/15 border-orange-500/40 text-orange-500 dark:text-orange-300'
  return 'from-amber-500/20 to-yellow-500/10 border-amber-500/35 text-amber-600 dark:text-amber-300'
}

function barBg(temp: number, kind: ThermalZone['kind']): string {
  if (kind === 'mold') return '#06b6d4'
  if (temp >= 285) return '#f43f5e'
  if (temp >= 245) return '#f97316'
  return '#f59e0b'
}
</script>

<template>
  <div class="hmi-panel p-4">
    <div class="flex items-center justify-between gap-2 mb-3">
      <div class="flex items-center gap-2">
        <span class="inline-block w-2 h-2 rounded-full bg-amber-400"></span>
        <h3 class="text-xs font-semibold uppercase tracking-wider text-[var(--hmi-text-muted)]">
          {{ t('barrelThermalTitle') }}
        </h3>
      </div>
      <span class="text-[11px] font-mono-num text-[var(--hmi-text-soft)]">
        {{ locale === 'zh' ? '落料段 → 计量段 → 喷嘴 | 模温' : 'FEED → METERING → NOZZLE | MOLD' }}
      </span>
    </div>

    <div class="flex flex-col lg:flex-row items-stretch gap-2.5">
      <!-- Barrel Heater Pipe -->
      <div class="flex-1 grid gap-1.5" :style="{ gridTemplateColumns: `repeat(${Math.max(1, barrelZones.length)}, minmax(0, 1fr))` }">
        <div
          v-for="z in barrelZones"
          :key="z.key"
          class="relative rounded-lg border bg-gradient-to-b px-2.5 py-2 flex flex-col justify-between transition-all"
          :class="heatColor(z.value, z.kind)"
        >
          <div class="flex items-center justify-between gap-1 text-[10px] font-mono-num opacity-85">
            <span class="font-semibold">{{ z.key }}</span>
            <span>{{ z.label }}</span>
          </div>
          <div class="mt-1.5 flex items-baseline gap-1 font-mono-num">
            <span class="text-lg font-bold tracking-tight text-[var(--hmi-text)]">{{ z.value }}</span>
            <span class="text-[11px] text-[var(--hmi-text-soft)]">°C</span>
          </div>
          <div v-if="z.delta !== null" class="mt-0.5 text-[10px] font-mono-num font-semibold" :class="z.delta > 0 ? 'text-rose-400' : 'text-cyan-400'">
            {{ z.delta > 0 ? '▲ +' : '▼ ' }}{{ z.delta }}°C
          </div>
          <!-- Heater band bar -->
          <div class="mt-2 h-1 w-full rounded-full bg-black/15 dark:bg-white/10 overflow-hidden">
            <div
              class="h-full rounded-full"
              :style="{
                width: `${Math.min(100, Math.max(20, ((z.value - 120) / 220) * 100))}%`,
                backgroundColor: barBg(z.value, z.kind),
              }"
            ></div>
          </div>
        </div>
      </div>

      <!-- Mold & Hot Runner Aux Thermal Cards -->
      <div v-if="moldTemp || hotRunnerTemp" class="flex gap-2 lg:w-52 shrink-0">
        <div
          v-if="hotRunnerTemp"
          class="flex-1 rounded-lg border bg-gradient-to-b px-2.5 py-2 flex flex-col justify-between"
          :class="heatColor(hotRunnerTemp.value, 'hotrunner')"
        >
          <span class="text-[10px] font-mono-num font-semibold opacity-85">{{ hotRunnerTemp.label }}</span>
          <div class="mt-1.5 flex items-baseline gap-0.5 font-mono-num">
            <span class="text-lg font-bold text-[var(--hmi-text)]">{{ hotRunnerTemp.value }}</span>
            <span class="text-[11px] text-[var(--hmi-text-soft)]">°C</span>
          </div>
          <div v-if="hotRunnerTemp.delta !== null" class="text-[10px] font-mono-num font-semibold text-rose-400">
            {{ hotRunnerTemp.delta > 0 ? '▲ +' : '▼ ' }}{{ hotRunnerTemp.delta }}°C
          </div>
        </div>

        <div
          v-if="moldTemp"
          class="flex-1 rounded-lg border bg-gradient-to-b px-2.5 py-2 flex flex-col justify-between"
          :class="heatColor(moldTemp.value, 'mold')"
        >
          <span class="text-[10px] font-mono-num font-semibold opacity-85">{{ moldTemp.label }}</span>
          <div class="mt-1.5 flex items-baseline gap-0.5 font-mono-num">
            <span class="text-lg font-bold text-[var(--hmi-text)]">{{ moldTemp.value }}</span>
            <span class="text-[11px] text-[var(--hmi-text-soft)]">°C</span>
          </div>
          <div v-if="moldTemp.delta !== null" class="text-[10px] font-mono-num font-semibold" :class="moldTemp.delta > 0 ? 'text-amber-400' : 'text-cyan-400'">
            {{ moldTemp.delta > 0 ? '▲ +' : '▼ ' }}{{ moldTemp.delta }}°C
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
