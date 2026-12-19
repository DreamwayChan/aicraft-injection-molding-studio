<script setup lang="ts">
import { computed } from 'vue'
import { AlertTriangle, CheckCircle2, Lock, ShieldAlert } from 'lucide-vue-next'
import type { EngineResponse, MoldMotionOutput, ToleranceBands } from '../../types/aicraft'
import { useI18n } from '../../i18n'

const props = defineProps<{
  response: EngineResponse
  ratedClampTon?: number
  previousParams?: Record<string, number>
}>()

const { t } = useI18n()

const moldMotion = computed<MoldMotionOutput | null>(() => {
  if (props.response.mold_motion && typeof props.response.mold_motion === 'object') {
    return props.response.mold_motion
  }
  const raw = props.response.data?.mold_motion
  return raw && typeof raw === 'object' ? (raw as MoldMotionOutput) : null
})

const tolBands = computed<ToleranceBands | null>(() => {
  if (props.response.tolerance_bands) return props.response.tolerance_bands
  const raw = props.response.data?.tolerance_bands
  return raw && typeof raw === 'object' ? (raw as ToleranceBands) : null
})

const clampParam = computed(() =>
  (props.response.parameters || []).find((p) => p.key === 'CLAMP_TON'),
)

const setpointTon = computed<number | null>(() => {
  const mmVal = moldMotion.value?.clamping_force_ton
  if (typeof mmVal === 'number' && Number.isFinite(mmVal)) return Number(mmVal.toFixed(1))
  const pVal = clampParam.value?.value
  if (typeof pVal === 'number' && Number.isFinite(pVal)) return Number(pVal.toFixed(1))
  return null
})

const requiredTon = computed<number | null>(() => {
  const v = moldMotion.value?.required_clamp_ton
  return typeof v === 'number' && Number.isFinite(v) ? Number(v.toFixed(1)) : null
})

const cavityPressure = computed<number | null>(() => {
  const v = moldMotion.value?.estimated_cavity_pressure
  return typeof v === 'number' && Number.isFinite(v) ? Number(v.toFixed(1)) : null
})

const pressureUnit = computed(() => moldMotion.value?.pressure_unit || 'MPa')

const clampStatus = computed(() => String(moldMotion.value?.clamp_status || '').trim().toLowerCase())

const warnings = computed<string[]>(() => {
  const raw = moldMotion.value?.warnings
  return Array.isArray(raw) ? raw.filter((w) => typeof w === 'string' && w.trim().length > 0) : []
})

const prevClamp = computed<number | undefined>(() => {
  const prev = props.previousParams?.CLAMP_TON
  return typeof prev === 'number' && Number.isFinite(prev) ? prev : undefined
})

const clampDelta = computed<number | null>(() => {
  if (setpointTon.value === null || prevClamp.value === undefined) return null
  const diff = Number((setpointTon.value - prevClamp.value).toFixed(1))
  return Math.abs(diff) >= 0.1 ? diff : null
})

const effectiveRatedTon = computed<number | null>(() => {
  if (typeof props.ratedClampTon === 'number' && Number.isFinite(props.ratedClampTon) && props.ratedClampTon > 0) {
    return props.ratedClampTon
  }
  return null
})

const utilizationPct = computed<number | null>(() => {
  const req = requiredTon.value ?? setpointTon.value
  if (req === null || effectiveRatedTon.value === null) return null
  return Math.round((req / effectiveRatedTon.value) * 100)
})

const utilizationBarPct = computed(() => {
  if (utilizationPct.value === null) return 0
  return Math.max(4, Math.min(100, utilizationPct.value))
})

const statusMeta = computed(() => {
  switch (clampStatus.value) {
    case 'insufficient_machine_tonnage':
      return {
        label: t('clampStatusInsufficient'),
        cls: 'bg-rose-500/15 border-rose-500/40 text-rose-500 dark:text-rose-300',
        barCls: 'bg-rose-500',
        icon: ShieldAlert,
      }
    case 'tight_headroom':
      return {
        label: t('clampStatusTight'),
        cls: 'bg-amber-500/15 border-amber-500/40 text-amber-600 dark:text-amber-300',
        barCls: 'bg-amber-500',
        icon: AlertTriangle,
      }
    case 'unverified_machine_cap':
      return {
        label: t('clampStatusUnverified'),
        cls: 'bg-slate-500/15 border-slate-500/35 text-[var(--hmi-text-muted)]',
        barCls: 'bg-slate-400',
        icon: Lock,
      }
    default:
      return {
        label: t('clampStatusOk'),
        cls: 'bg-emerald-500/15 border-emerald-500/40 text-emerald-600 dark:text-emerald-300',
        barCls:
          utilizationPct.value !== null && utilizationPct.value > 100
            ? 'bg-rose-500'
            : utilizationPct.value !== null && utilizationPct.value > 90
              ? 'bg-amber-500'
              : 'bg-emerald-500',
        icon: CheckCircle2,
      }
  }
})

const hasClampData = computed(
  () =>
    setpointTon.value !== null ||
    requiredTon.value !== null ||
    cavityPressure.value !== null ||
    warnings.value.length > 0,
)
</script>

<template>
  <div v-if="hasClampData" class="hmi-panel p-4 space-y-3">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <div class="flex items-center gap-2">
        <Lock class="w-4 h-4 text-cyan-500" />
        <h3 class="text-xs font-semibold uppercase tracking-wider text-[var(--hmi-text-muted)]">
          {{ t('clampCardTitle') }}
        </h3>
      </div>

      <span
        v-if="clampStatus || setpointTon !== null"
        class="inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[10.5px] font-mono-num font-bold uppercase"
        :class="statusMeta.cls"
      >
        <component :is="statusMeta.icon" class="w-3 h-3" />
        {{ statusMeta.label }}
      </span>
    </div>

    <div class="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
      <!-- Recommended Clamp Setpoint -->
      <div class="px-3 py-2.5 rounded-lg bg-[var(--hmi-surface-2)] border border-[var(--hmi-border)]">
        <div class="text-[10.5px] text-[var(--hmi-text-soft)]">{{ t('clampSetpointLabel') }}</div>
        <div class="mt-0.5 flex items-baseline gap-1.5 font-mono-num">
          <span class="text-lg font-bold text-cyan-600 dark:text-cyan-300">
            {{ setpointTon !== null ? `${setpointTon}` : '—' }}
          </span>
          <span class="text-xs text-[var(--hmi-text-soft)]">t</span>
          <span
            v-if="clampDelta !== null"
            class="text-[10px] font-semibold"
            :class="clampDelta > 0 ? 'text-amber-500' : 'text-emerald-500'"
          >
            {{ clampDelta > 0 ? `+${clampDelta}` : clampDelta }}
          </span>
        </div>
        <div v-if="tolBands" class="text-[10px] font-mono-num text-[var(--hmi-text-soft)]">
          ±{{ tolBands.clamp_force_tol_pct }}%
        </div>
      </div>

      <!-- Required Clamp (incl. 1.15x SF) -->
      <div class="px-3 py-2.5 rounded-lg bg-[var(--hmi-surface-2)] border border-[var(--hmi-border)]">
        <div class="text-[10.5px] text-[var(--hmi-text-soft)]">{{ t('clampRequiredLabel') }}</div>
        <div class="mt-0.5 flex items-baseline gap-1 font-mono-num">
          <span class="text-lg font-bold text-[var(--hmi-text)]">
            {{ requiredTon !== null ? `${requiredTon}` : '—' }}
          </span>
          <span class="text-xs text-[var(--hmi-text-soft)]">t</span>
        </div>
      </div>

      <!-- Est. Cavity Pressure -->
      <div class="px-3 py-2.5 rounded-lg bg-[var(--hmi-surface-2)] border border-[var(--hmi-border)]">
        <div class="text-[10.5px] text-[var(--hmi-text-soft)]">{{ t('clampCavityPressureLabel') }}</div>
        <div class="mt-0.5 flex items-baseline gap-1 font-mono-num">
          <span class="text-lg font-bold text-[var(--hmi-text)]">
            {{ cavityPressure !== null ? `${cavityPressure}` : '—' }}
          </span>
          <span class="text-xs text-[var(--hmi-text-soft)]">{{ pressureUnit }}</span>
        </div>
      </div>

      <!-- Press Capacity & Utilization -->
      <div class="px-3 py-2.5 rounded-lg bg-[var(--hmi-surface-2)] border border-[var(--hmi-border)]">
        <div class="flex items-center justify-between text-[10.5px] text-[var(--hmi-text-soft)]">
          <span>{{ t('clampUtilizationLabel') }}</span>
          <span v-if="effectiveRatedTon" class="font-mono-num">{{ effectiveRatedTon }}t</span>
        </div>
        <div class="mt-0.5 flex items-baseline justify-between font-mono-num">
          <span
            class="text-lg font-bold"
            :class="
              utilizationPct !== null && utilizationPct > 100
                ? 'text-rose-500'
                : utilizationPct !== null && utilizationPct > 90
                  ? 'text-amber-500'
                  : 'text-[var(--hmi-text)]'
            "
          >
            {{ utilizationPct !== null ? `${utilizationPct}%` : '—' }}
          </span>
          <span v-if="requiredTon !== null && effectiveRatedTon" class="text-[10px] text-[var(--hmi-text-soft)]">
            {{ (effectiveRatedTon / requiredTon).toFixed(2) }}×
          </span>
        </div>
        <div v-if="utilizationPct !== null" class="mt-1 h-1.5 w-full rounded-full bg-slate-500/20 overflow-hidden">
          <div
            class="h-full rounded-full transition-all"
            :class="statusMeta.barCls"
            :style="{ width: `${utilizationBarPct}%` }"
          ></div>
        </div>
      </div>
    </div>

    <!-- Clamping & Mold Motion Warnings -->
    <div
      v-if="warnings.length"
      class="rounded-lg border border-amber-500/35 bg-amber-500/10 p-2.5 space-y-1 text-[11px] text-amber-700 dark:text-amber-300"
    >
      <div class="flex items-center gap-1.5 font-semibold text-[10.5px] uppercase tracking-wider">
        <AlertTriangle class="w-3.5 h-3.5 shrink-0" />
        <span>{{ t('clampWarningsTitle') }}</span>
      </div>
      <ul class="m-0 pl-4 space-y-0.5 list-disc">
        <li v-for="(w, idx) in warnings" :key="idx">{{ w }}</li>
      </ul>
    </div>
  </div>
</template>
