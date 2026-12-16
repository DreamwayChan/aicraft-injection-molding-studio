<script setup lang="ts">
import { computed, ref } from 'vue'
import { Activity, AlertTriangle, ChevronDown, ChevronRight, ClipboardCheck, Cpu, OctagonAlert, RotateCcw, ShieldCheck } from 'lucide-vue-next'
import type { EngineResponse, MachineMoldSanityCheck, ThinkingParamChange } from '../../types/aicraft'
import { useI18n } from '../../i18n'
import { getParamLabel } from '../../data/paramCatalog'

const props = defineProps<{
  response: EngineResponse
}>()

const { t, locale } = useI18n()
const showRationale = ref(true)

const MARGIN_KEY_LABELS: Record<string, string> = {
  iv: 'Injection velocity headroom',
  velocity: 'Injection velocity headroom',
  ip: 'Injection pressure headroom',
  pressure: 'Injection pressure headroom',
  clamp: 'Clamp force headroom',
  shear: 'Gate shear headroom',
  fill: 'Fill/freeze window headroom',
  pack: 'Packing/gate-freeze headroom',
  cool: 'Cooling time headroom',
  cooling: 'Cooling time headroom',
  melt: 'Melt thermal headroom',
  cushion: 'Screw cushion headroom',
}

const thinking = computed(() => props.response.thinking || null)
const margins = computed(() => {
  const stab = thinking.value?.stability
  if (!stab) return []
  if (Array.isArray(stab.margins) && stab.margins.length > 0) {
    return stab.margins.map((m, idx) => {
      const rawVal =
        typeof m.headroom === 'number'
          ? m.headroom
          : typeof m.ratio === 'number'
            ? m.ratio
            : typeof m.margin === 'number'
              ? m.margin
              : 0.5
      const signedPct = Math.round(rawVal * 100)
      const barPct = Math.round(Math.max(4, Math.min(100, rawVal * 100)))
      const k = m.key || `m-${idx}`
      return {
        key: k,
        label: m.label || MARGIN_KEY_LABELS[k] || k,
        signedPct,
        barPct,
        status: m.status || (rawVal >= 0.30 ? 'ok' : rawVal >= 0.05 ? 'warn' : 'tight'),
      }
    })
  }
  const mKeys = stab.margin_keys
  const mVals = stab.margin_headrooms
  if (Array.isArray(mKeys) && Array.isArray(mVals) && mKeys.length > 0) {
    return mKeys.map((k, idx) => {
      const rawVal = typeof mVals[idx] === 'number' ? mVals[idx] : 0.5
      const signedPct = Math.round(rawVal * 100)
      const barPct = Math.round(Math.max(4, Math.min(100, rawVal * 100)))
      return {
        key: k || `m-${idx}`,
        label: MARGIN_KEY_LABELS[k] || `${k} headroom`,
        signedPct,
        barPct,
        status: rawVal >= 0.30 ? 'ok' : rawVal >= 0.05 ? 'warn' : 'tight',
      }
    })
  }
  return []
})

const sanityCard = computed(() => {
  const raw = thinking.value?.machine_mold_sanity
  if (!raw) return null
  let checks: MachineMoldSanityCheck[] = []
  if (Array.isArray(raw.checks) && raw.checks.length > 0) {
    checks = raw.checks
  } else if (
    Array.isArray(raw.axis_keys) &&
    Array.isArray(raw.axis_labels) &&
    Array.isArray(raw.axis_values) &&
    Array.isArray(raw.axis_limits) &&
    Array.isArray(raw.axis_statuses)
  ) {
    checks = raw.axis_keys.map((k, idx) => ({
      key: k,
      label: raw.axis_labels![idx] || k,
      value: raw.axis_values![idx] || '',
      limit: raw.axis_limits![idx] || '',
      status: raw.axis_statuses![idx] || 'ok',
    }))
  }
  if (!checks.length) return null
  const verdict = String(raw.verdict || 'ok').toLowerCase()
  return { verdict, checks }
})

const steps = computed(() => (Array.isArray(thinking.value?.steps) ? thinking.value!.steps! : []))
const paramChanges = computed(() =>
  Array.isArray(thinking.value?.param_changes) ? thinking.value!.param_changes! : [],
)
const trialContract = computed(() => thinking.value?.trial_contract || null)
const rollbackPairs = computed(() => {
  const tc = trialContract.value
  if (!tc || !Array.isArray(tc.rollback_keys)) return []
  return tc.rollback_keys.map((k, idx) => ({
    key: k,
    val: Array.isArray(tc.rollback_values) ? tc.rollback_values[idx] : undefined,
  }))
})

function rowBefore(row: ThinkingParamChange): number | string | undefined {
  const v = row.before !== undefined ? row.before : row.from
  return v === null ? undefined : v
}

function rowAfter(row: ThinkingParamChange): number | string | undefined {
  const v = row.after !== undefined ? row.after : row.to
  return v === null ? undefined : v
}

function rowDelta(row: ThinkingParamChange): string | undefined {
  if (row.delta !== undefined && row.delta !== '') return String(row.delta)
  const b = Number(rowBefore(row))
  const a = Number(rowAfter(row))
  if (Number.isFinite(b) && Number.isFinite(a) && rowBefore(row) !== undefined && rowAfter(row) !== undefined) {
    const diff = Number((a - b).toFixed(2))
    if (Math.abs(diff) > 1e-6) return diff > 0 ? `+${diff}` : `${diff}`
  }
  return undefined
}

function marginColor(status: string, signedPct: number): string {
  if (status === 'tight' || signedPct < 5) return 'bg-rose-500'
  if (status === 'warn' || signedPct < 30) return 'bg-amber-500'
  return 'bg-emerald-500'
}

function sanityStatusBadgeCls(st: string): string {
  if (st === 'risk') return 'bg-rose-500/15 border-rose-500/40 text-rose-500 dark:text-rose-300'
  if (st === 'warn') return 'bg-amber-500/15 border-amber-500/40 text-amber-600 dark:text-amber-300'
  return 'bg-emerald-500/15 border-emerald-500/40 text-emerald-600 dark:text-emerald-300'
}
</script>

<template>
  <div class="hmi-panel p-4">
    <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
      <div class="flex items-center gap-2">
        <Cpu class="w-4 h-4 text-cyan-500" />
        <h3 class="text-xs font-semibold uppercase tracking-wider text-[var(--hmi-text-muted)]">
          {{ t('thinkingTitle') }}
        </h3>
      </div>

      <div class="flex flex-wrap items-center gap-2 text-[11px] font-mono-num">
        <span
          v-if="thinking?.logic_name || response.method"
          class="px-2 py-0.5 rounded bg-cyan-500/10 border border-cyan-500/25 text-cyan-600 dark:text-cyan-300"
        >
          {{ thinking?.logic_name || response.method }}
        </span>
        <span
          v-if="response.confidence"
          class="px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/25 text-emerald-600 dark:text-emerald-300 uppercase"
        >
          {{ t('confidenceLabel') }}: {{ response.confidence }}
        </span>
      </div>
    </div>

    <!-- Summary box -->
    <div class="hmi-panel-inset p-3 text-xs leading-relaxed text-[var(--hmi-text)]">
      <div class="text-[10px] font-mono-num uppercase tracking-wider text-cyan-500 mb-1">
        {{ t('summaryLabel') }}
      </div>
      <p class="m-0">{{ thinking?.summary || response.summary }}</p>
    </div>

    <!-- 5-Axis Machine-Mold Pre-Flight Sanity Check -->
    <div v-if="sanityCard" class="mt-3">
      <div class="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--hmi-text-muted)] mb-2">
        <span class="inline-flex items-center gap-1.5 font-medium">
          <Activity class="w-3.5 h-3.5 text-cyan-500" />
          {{ t('sanityCardTitle') }}
        </span>
        <span
          class="px-2 py-0.5 rounded text-[10px] font-mono-num font-bold uppercase border"
          :class="
            sanityCard.verdict === 'infeasible'
              ? 'bg-rose-500/15 border-rose-500/40 text-rose-500 dark:text-rose-300'
              : sanityCard.verdict === 'marginal'
                ? 'bg-amber-500/15 border-amber-500/40 text-amber-600 dark:text-amber-300'
                : 'bg-emerald-500/15 border-emerald-500/40 text-emerald-600 dark:text-emerald-300'
          "
        >
          {{
            sanityCard.verdict === 'infeasible'
              ? t('sanityVerdictRisk')
              : sanityCard.verdict === 'marginal'
                ? t('sanityVerdictWarn')
                : t('sanityVerdictOk')
          }}
        </span>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
        <div
          v-for="chk in sanityCard.checks"
          :key="chk.key"
          class="px-2.5 py-2 rounded-lg bg-[var(--hmi-surface-2)] border border-[var(--hmi-border)] flex flex-col justify-between gap-1"
        >
          <div class="flex items-center justify-between gap-1.5">
            <span class="text-[10.5px] text-[var(--hmi-text-muted)] truncate">{{ chk.label }}</span>
            <span
              class="px-1.5 py-0.2 rounded text-[9.5px] font-mono-num font-bold uppercase border shrink-0"
              :class="sanityStatusBadgeCls(chk.status)"
            >
              {{ chk.status.toUpperCase() }}
            </span>
          </div>
          <div class="flex items-baseline justify-between gap-1 font-mono-num">
            <span class="text-xs font-bold text-[var(--hmi-text)]">{{ chk.value }}</span>
            <span class="text-[10px] text-[var(--hmi-text-soft)]">{{ chk.limit }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Process Window Headroom Gauges -->
    <div v-if="margins.length" class="mt-3">
      <div class="flex items-center justify-between text-[11px] text-[var(--hmi-text-muted)] mb-2">
        <span class="inline-flex items-center gap-1.5 font-medium">
          <ShieldCheck class="w-3.5 h-3.5 text-emerald-500" />
          {{ t('stabilityHeadroom') }}
        </span>
        <span v-if="thinking?.stability?.level_label || thinking?.stability?.level" class="font-mono-num text-[11px] text-emerald-500 font-semibold uppercase">
          Window: {{ thinking?.stability?.level_label || thinking?.stability?.level }}
        </span>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <div
          v-for="m in margins"
          :key="m.key"
          class="px-3 py-2 rounded-lg bg-[var(--hmi-surface-2)] border border-[var(--hmi-border)]"
        >
          <div class="flex items-center justify-between text-[11px] mb-1">
            <span class="text-[var(--hmi-text-muted)] truncate">{{ m.label }}</span>
            <span
              class="font-mono-num font-bold"
              :class="m.signedPct < 5 ? 'text-rose-500' : 'text-[var(--hmi-text)]'"
            >
              {{ m.signedPct >= 0 ? `+${m.signedPct}%` : `${m.signedPct}%` }}
            </span>
          </div>
          <div class="h-1.5 w-full rounded-full bg-slate-500/20 overflow-hidden">
            <div class="h-full rounded-full transition-all" :class="marginColor(m.status, m.signedPct)" :style="{ width: `${m.barPct}%` }"></div>
          </div>
        </div>
      </div>
    </div>

    <!-- Step-by-step physics & rule trace -->
    <div v-if="steps.length" class="mt-3">
      <div class="text-[11px] font-medium text-[var(--hmi-text-muted)] mb-1.5">
        {{ t('reasoningSteps') }}
      </div>
      <ol class="m-0 pl-4 space-y-1.5 text-xs text-[var(--hmi-text-muted)] list-decimal">
        <li v-for="(s, idx) in steps" :key="idx" class="leading-relaxed">
          <span class="text-[var(--hmi-text)]">{{ s }}</span>
        </li>
      </ol>
    </div>

    <!-- Per-Parameter Rationale -->
    <div v-if="paramChanges.length" class="mt-3 pt-3 border-t border-[var(--hmi-border)]">
      <button
        type="button"
        class="flex items-center gap-1.5 text-[11px] font-medium text-[var(--hmi-text-muted)] hover:text-[var(--hmi-text)] cursor-pointer"
        @click="showRationale = !showRationale"
      >
        <component :is="showRationale ? ChevronDown : ChevronRight" class="w-3.5 h-3.5" />
        {{ t('paramRationale') }} ({{ paramChanges.length }})
      </button>

      <div v-if="showRationale" class="mt-2 overflow-x-auto">
        <table class="w-full text-left text-xs border-collapse">
          <thead>
            <tr class="border-b border-[var(--hmi-border)] text-[10px] uppercase font-mono-num text-[var(--hmi-text-soft)]">
              <th class="py-1.5 pr-3">Key</th>
              <th class="py-1.5 pr-3">{{ t('colValueDelta') }}</th>
              <th class="py-1.5">{{ t('colRationale') }}</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-[var(--hmi-border)]">
            <tr v-for="(row, i) in paramChanges" :key="`${row.key}-${i}`">
              <td class="py-1.5 pr-3 whitespace-nowrap">
                <span class="font-mono-num font-bold text-cyan-600 dark:text-cyan-400">{{ row.key }}</span>
                <span class="ml-1.5 text-[11px] text-[var(--hmi-text-soft)]">
                  {{ getParamLabel(row.key, locale) }}
                </span>
              </td>
              <td class="py-1.5 pr-3 font-mono-num whitespace-nowrap">
                <template v-if="rowBefore(row) !== undefined && rowAfter(row) !== undefined">
                  <span class="text-[var(--hmi-text-soft)] line-through mr-1">{{ rowBefore(row) }}</span>
                  <span class="font-bold text-[var(--hmi-text)]">{{ rowAfter(row) }}</span>
                  <span
                    v-if="rowDelta(row) !== undefined"
                    class="ml-1 text-[10px] px-1 py-0.5 rounded"
                    :class="String(rowDelta(row)).startsWith('-') ? 'bg-rose-500/15 text-rose-400' : 'bg-emerald-500/15 text-emerald-400'"
                  >
                    {{ rowDelta(row) }}
                  </span>
                </template>
                <template v-else-if="rowAfter(row) !== undefined">
                  <span class="font-bold text-[var(--hmi-text)]">{{ rowAfter(row) }}</span>
                </template>
              </td>
              <td class="py-1.5 text-[var(--hmi-text-muted)]">{{ row.reason || '—' }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- P0-3 Controlled-Trial Verification, Stop-Condition & Rollback Contract -->
    <div
      v-if="trialContract"
      class="mt-3 pt-3 border-t border-[var(--hmi-border)] space-y-2.5"
    >
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="flex items-center gap-1.5 text-xs font-semibold text-[var(--hmi-text)]">
          <ClipboardCheck class="w-4 h-4 text-amber-500" />
          <span>{{ t('trialContractTitle') }}</span>
        </div>
        <span
          class="px-2 py-0.5 rounded text-[10.5px] font-mono-num font-bold uppercase border"
          :class="
            trialContract.status === 'halt_check_tooling_or_machine'
              ? 'bg-rose-500/15 border-rose-500/35 text-rose-500 dark:text-rose-300'
              : 'bg-amber-500/15 border-amber-500/35 text-amber-600 dark:text-amber-300'
          "
        >
          {{
            trialContract.status === 'halt_check_tooling_or_machine'
              ? t('trialStatusHalt')
              : t('trialStatusControlled')
          }}
        </span>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-2.5 text-xs">
        <!-- Verification SOP -->
        <div class="p-2.5 rounded-lg bg-[var(--hmi-surface-2)] border border-[var(--hmi-border)]">
          <div class="text-[10.5px] font-mono-num uppercase tracking-wider text-cyan-500 font-semibold mb-1.5">
            {{ t('trialVerifyTitle') }}
          </div>
          <ul class="m-0 pl-4 space-y-1 text-[var(--hmi-text-muted)] list-disc">
            <li v-for="(step, idx) in trialContract.verification_steps" :key="`vs-${idx}`" class="leading-relaxed">
              {{ step }}
            </li>
          </ul>
        </div>

        <!-- Stop Conditions -->
        <div class="p-2.5 rounded-lg bg-rose-500/5 border border-rose-500/25">
          <div class="flex items-center gap-1 text-[10.5px] font-mono-num uppercase tracking-wider text-rose-500 dark:text-rose-400 font-semibold mb-1.5">
            <OctagonAlert class="w-3.5 h-3.5" />
            <span>{{ t('trialStopTitle') }}</span>
          </div>
          <ul class="m-0 pl-4 space-y-1 text-[var(--hmi-text-muted)] list-disc">
            <li v-for="(cond, idx) in trialContract.stop_conditions" :key="`sc-${idx}`" class="leading-relaxed">
              {{ cond }}
            </li>
          </ul>
        </div>
      </div>

      <!-- Coupled Side-Effect Watchlist -->
      <div
        v-if="trialContract.coupled_risk_warnings?.length"
        class="p-2.5 rounded-lg bg-amber-500/5 border border-amber-500/25 text-xs"
      >
        <div class="flex items-center gap-1 text-[10.5px] font-mono-num uppercase tracking-wider text-amber-600 dark:text-amber-400 font-semibold mb-1">
          <AlertTriangle class="w-3.5 h-3.5" />
          <span>{{ t('trialRiskTitle') }}</span>
        </div>
        <ul class="m-0 pl-4 space-y-1 text-[var(--hmi-text-muted)] list-disc">
          <li v-for="(warn, idx) in trialContract.coupled_risk_warnings" :key="`rw-${idx}`" class="leading-relaxed">
            {{ warn }}
          </li>
        </ul>
      </div>

      <!-- Reverse-Order Prefix Rollback -->
      <div class="p-2.5 rounded-lg bg-[var(--hmi-surface-2)] border border-[var(--hmi-border)] text-xs">
        <div class="flex items-center gap-1 text-[10.5px] font-mono-num uppercase tracking-wider text-[var(--hmi-text-soft)] font-semibold mb-1.5">
          <RotateCcw class="w-3.5 h-3.5 text-cyan-500" />
          <span>{{ t('trialRollbackTitle') }}</span>
        </div>
        <div v-if="rollbackPairs.length" class="flex flex-wrap items-center gap-1.5 mb-1.5">
          <span
            v-for="(pair, idx) in rollbackPairs"
            :key="`rb-${pair.key}-${idx}`"
            class="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[var(--hmi-surface)] border border-[var(--hmi-border-strong)] font-mono-num text-[11px]"
          >
            <span class="text-[10px] text-[var(--hmi-text-soft)]">{{ idx + 1 }}.</span>
            <span class="font-bold text-cyan-600 dark:text-cyan-400">{{ pair.key }}</span>
            <span class="text-[var(--hmi-text-soft)]">=</span>
            <span class="font-bold text-[var(--hmi-text)]">{{ pair.val }}</span>
          </span>
        </div>
        <p class="m-0 text-[11px] text-[var(--hmi-text-muted)]">{{ trialContract.rollback_summary }}</p>
      </div>
    </div>
  </div>
</template>
