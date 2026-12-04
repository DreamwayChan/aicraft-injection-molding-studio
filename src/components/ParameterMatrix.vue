<script setup lang="ts">
import { computed, ref } from 'vue'
import type { EngineResponse, ToleranceBands } from '../types/aicraft'
import { useI18n } from '../i18n'
import {
  PARAM_GROUPS_ORDER,
  classifyParamGroup,
  formatParamTolerance,
  getParamLabel,
  normalizeUnitDisplay,
} from '../data/paramCatalog'

const props = defineProps<{
  response: EngineResponse
  previousParams?: Record<string, number>
}>()

const { t, locale } = useI18n()
const onlyChanged = ref(false)

interface EnrichedParam {
  key: string
  label: string
  value: number | string | null
  unit: string
  group: string
  tol?: string | null
  before?: number
  delta?: number
}

const tolBands = computed<ToleranceBands | null>(() => {
  if (props.response.tolerance_bands) return props.response.tolerance_bands
  const raw = props.response.data?.tolerance_bands
  return raw && typeof raw === 'object' ? (raw as ToleranceBands) : null
})

const hasComparison = computed(() => Boolean(props.previousParams && Object.keys(props.previousParams).length > 0))

const enriched = computed<EnrichedParam[]>(() => {
  const skipKeys = new Set([
    'injection_stage',
    'holding_stage',
    'metering_stage',
    'barrel_temperature_stage',
    'VPTM',
    'VP_switch_mode',
  ])
  return (props.response.parameters || [])
    .filter((p) => !skipKeys.has(p.key))
    .map((p) => {
      const numVal = typeof p.value === 'number' ? p.value : undefined
      const prevVal = props.previousParams?.[p.key]
      let delta: number | undefined
      if (numVal !== undefined && typeof prevVal === 'number') {
        const diff = Number((numVal - prevVal).toFixed(2))
        if (Math.abs(diff) >= 0.05) {
          delta = diff
        }
      }
      return {
        key: p.key,
        label: getParamLabel(p.key, locale.value, p.name),
        value: numVal !== undefined ? Number(numVal.toFixed(2)) : p.value,
        unit: normalizeUnitDisplay(p.unit || ''),
        group: classifyParamGroup(p.key, p.group),
        tol: formatParamTolerance(p.key, tolBands.value),
        before: delta !== undefined ? Number(prevVal!.toFixed(2)) : undefined,
        delta,
      }
    })
})

const changedCount = computed(() => enriched.value.filter((p) => p.delta !== undefined).length)

const grouped = computed(() => {
  const filtered = onlyChanged.value && hasComparison.value
    ? enriched.value.filter((p) => p.delta !== undefined)
    : enriched.value

  return PARAM_GROUPS_ORDER.map((g) => ({
    id: g.id,
    title: g.labels[locale.value] || g.labels.en,
    items: filtered.filter((p) => p.group === g.id),
  })).filter((g) => g.items.length > 0)
})
</script>

<template>
  <div class="hmi-panel p-4">
    <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
      <div class="flex flex-wrap items-center gap-2">
        <span class="inline-block w-2 h-2 rounded-full bg-indigo-400"></span>
        <h3 class="text-xs font-semibold uppercase tracking-wider text-[var(--hmi-text-muted)]">
          {{ t('paramMatrixTitle') }}
        </h3>
        <span class="text-[11px] font-mono-num text-[var(--hmi-text-soft)]">
          ({{ enriched.length }})
        </span>
        <span
          v-if="tolBands"
          class="px-2 py-0.5 rounded font-mono-num text-[10px] font-semibold"
          :class="
            tolBands.grade_tier === 'precision_optical'
              ? 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-300 border border-cyan-500/30'
              : 'bg-slate-500/15 text-[var(--hmi-text-muted)] border border-[var(--hmi-border)]'
          "
        >
          {{ tolBands.grade_tier === 'precision_optical' ? t('tolPrecisionBadge') : t('tolStandardBadge') }}
        </span>
      </div>

      <div v-if="hasComparison" class="flex items-center gap-1 p-0.5 rounded-lg bg-[var(--hmi-surface-2)] border border-[var(--hmi-border)] text-[11px]">
        <button
          type="button"
          class="px-2.5 py-1 rounded-md transition-colors cursor-pointer"
          :class="!onlyChanged ? 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-300 font-medium' : 'text-[var(--hmi-text-muted)]'"
          @click="onlyChanged = false"
        >
          {{ t('allParams') }}
        </button>
        <button
          type="button"
          class="px-2.5 py-1 rounded-md transition-colors cursor-pointer font-mono-num"
          :class="onlyChanged ? 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-300 font-medium' : 'text-[var(--hmi-text-muted)]'"
          @click="onlyChanged = true"
        >
          {{ t('changedOnly') }} ({{ changedCount }})
        </button>
      </div>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
      <div
        v-for="group in grouped"
        :key="group.id"
        class="hmi-panel-inset p-3 flex flex-col"
      >
        <div class="text-[11px] font-semibold uppercase tracking-wider text-[var(--hmi-text-soft)] pb-1.5 mb-2 border-b border-[var(--hmi-border)]">
          {{ group.title }}
        </div>
        <div class="space-y-1.5">
          <div
            v-for="item in group.items"
            :key="item.key"
            class="flex items-center justify-between gap-2 px-2 py-1 rounded text-xs transition-colors"
            :class="item.delta !== undefined ? 'bg-cyan-500/10 border border-cyan-500/25' : 'hover:bg-black/5 dark:hover:bg-white/5'"
          >
            <div class="min-w-0 flex items-baseline gap-1.5">
              <span class="font-mono-num text-[11px] font-bold text-cyan-600 dark:text-cyan-400 shrink-0">
                {{ item.key }}
              </span>
              <span class="text-[11px] text-[var(--hmi-text-muted)] truncate">
                {{ item.label }}
              </span>
            </div>

            <div class="flex items-baseline gap-1.5 font-mono-num shrink-0">
              <span v-if="item.before !== undefined" class="text-[10px] text-[var(--hmi-text-soft)] line-through">
                {{ item.before }}
              </span>
              <span class="font-bold text-[var(--hmi-text)]">{{ item.value }}</span>
              <span v-if="item.unit" class="text-[10px] text-[var(--hmi-text-soft)]">{{ item.unit }}</span>
              <span
                v-if="item.tol && item.delta === undefined"
                class="text-[9.5px] text-[var(--hmi-text-soft)] opacity-80"
              >
                {{ item.tol }}
              </span>
              <span
                v-if="item.delta !== undefined"
                class="text-[10px] font-semibold px-1 rounded"
                :class="item.delta > 0 ? 'bg-emerald-500/15 text-emerald-500 dark:text-emerald-400' : 'bg-rose-500/15 text-rose-500 dark:text-rose-400'"
              >
                {{ item.delta > 0 ? '+' : '' }}{{ item.delta }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
