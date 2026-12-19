<script setup lang="ts">
import { computed } from 'vue'
import type { HotRunnerSchedule, MoldMotionOutput, ToleranceBands } from '../types/aicraft'
import { activeMachine, activeMold, activePolymer, studioState } from '../stores/studio'
import { useI18n } from '../i18n'
import {
  PARAM_GROUPS_ORDER,
  classifyParamGroup,
  formatParamTolerance,
  getParamLabel,
  normalizeUnitDisplay,
} from '../data/paramCatalog'

const { t, locale } = useI18n()

const run = computed(() => studioState.currentRun)

const tolBands = computed<ToleranceBands | null>(() => {
  const resp = run.value?.response
  if (!resp) return null
  if (resp.tolerance_bands) return resp.tolerance_bands
  const raw = resp.data?.tolerance_bands
  return raw && typeof raw === 'object' ? (raw as ToleranceBands) : null
})

const hrSchedule = computed<HotRunnerSchedule | null>(() => {
  const resp = run.value?.response
  if (!resp) return null
  if (resp.hot_runner_schedule) return resp.hot_runner_schedule
  const raw = resp.data?.hot_runner_schedule
  return raw && typeof raw === 'object' ? (raw as HotRunnerSchedule) : null
})

const moldMotion = computed<MoldMotionOutput | null>(() => {
  const resp = run.value?.response
  if (!resp) return null
  if (resp.mold_motion) return resp.mold_motion
  const raw = resp.data?.mold_motion
  return raw && typeof raw === 'object' ? (raw as MoldMotionOutput) : null
})

const grouped = computed(() => {
  if (!run.value) return []
  const params = run.value.response.parameters || []
  const skipDedicatedHrGroups = Boolean(hrSchedule.value && hrSchedule.value.zones_count > 0)
  return PARAM_GROUPS_ORDER.filter(
    (g) => !(skipDedicatedHrGroups && (g.id === 'hot_runner' || g.id === 'valve_gate')),
  )
    .map((g) => ({
      id: g.id,
      title: g.labels[locale.value] || g.labels.en,
      items: params
        .filter((p) => classifyParamGroup(p.key, p.group) === g.id)
        .map((p) => ({
          key: p.key,
          label: getParamLabel(p.key, locale.value, p.name),
          value: typeof p.value === 'number' ? Number(p.value.toFixed(2)) : p.value,
          unit: normalizeUnitDisplay(p.unit || ''),
          tol: formatParamTolerance(p.key, tolBands.value),
        })),
    }))
    .filter((g) => g.items.length > 0)
})
</script>

<template>
  <section v-if="run" class="print-only text-slate-900 bg-white p-2 text-xs">
    <!-- Header -->
    <div class="border-b-2 border-slate-900 pb-2 mb-3 flex items-end justify-between">
      <div>
        <div class="text-[10px] font-mono tracking-widest uppercase text-slate-500">
          AICRAFT STUDIO · {{ run.phase }} {{ run.mode.toUpperCase() }}
        </div>
        <h1 class="text-lg font-bold tracking-tight m-0">{{ t('sheetHeaderTitle') }}</h1>
      </div>
      <div class="text-right font-mono text-[11px]">
        <div><strong>JOB:</strong> {{ run.jobId }}</div>
        <div><strong>DATE:</strong> {{ new Date(run.createdAt).toLocaleString() }}</div>
        <div v-if="tolBands" class="text-[10px] font-bold text-slate-700">
          {{ tolBands.grade_tier === 'precision_optical' ? t('tolPrecisionBadge') : t('tolStandardBadge') }}
        </div>
      </div>
    </div>

    <!-- Machine / Mold / Material Spec Bar -->
    <div class="grid grid-cols-3 gap-2 mb-3 border border-slate-300 rounded p-2 text-[11px]">
      <div>
        <div class="font-bold uppercase text-[10px] text-slate-500">{{ t('machineLabel') }}</div>
        <div class="font-semibold">{{ run.machineLabel }}</div>
        <div class="text-slate-600">
          Stroke: {{ activeMachine?.injector_max_injection_stroke_mm ?? '-' }} mm ·
          Open: {{ activeMachine?.max_opening_stroke_mm ?? '-' }} mm ·
          Zones: {{ activeMachine?.machine_barrel_temperature_stage ?? 5 }}
        </div>
      </div>
      <div>
        <div class="font-bold uppercase text-[10px] text-slate-500">{{ t('moldLabel') }}</div>
        <div class="font-semibold">{{ run.moldLabel }}</div>
        <div class="text-slate-600">
          Wall: {{ activeMold?.product_ave_thickness ?? '-' }} mm ·
          Shot: {{ activeMold?.target_shot_weight_g ?? '-' }} g
          <template v-if="activeMold?.product_length_mm">
            · {{ activeMold.product_length_mm }}×{{ activeMold.product_width_mm ?? '-' }}×{{ activeMold.product_height_mm ?? '-' }} mm
          </template>
          <template v-if="activeMold?.projected_area_cm2">
            · Area: {{ activeMold.projected_area_cm2 }}<template v-if="activeMold?.runner_projected_area_cm2">+{{ activeMold.runner_projected_area_cm2 }}</template> cm²
          </template>
          <template v-if="activeMold?.part_geometry === 'cylinder'">
            · Cylinder
          </template>
        </div>
      </div>
      <div>
        <div class="font-bold uppercase text-[10px] text-slate-500">{{ t('polymerLabel') }}</div>
        <div class="font-semibold">{{ run.polymerLabel }}</div>
        <div class="text-slate-600">
          Density: {{ activePolymer?.melt_density ?? '-' }} g/cm³ ·
          Dry: {{ activePolymer?.drying_temp_c ?? '-' }}°C / {{ activePolymer?.drying_time_h ?? '-' }}h
        </div>
      </div>
    </div>

    <!-- Summary -->
    <div class="mb-3 p-2 bg-slate-50 border border-slate-200 rounded text-[11px]">
      <strong>{{ t('summaryLabel') }}:</strong> {{ run.response.summary }}
    </div>

    <!-- Clamping Force & Advisories Box -->
    <div
      v-if="moldMotion && (moldMotion.clamping_force_ton != null || moldMotion.required_clamp_ton != null || moldMotion.warnings?.length)"
      class="mb-3 p-2 border border-slate-300 rounded text-[10.5px] break-inside-avoid"
    >
      <div class="flex flex-wrap items-center justify-between gap-2 font-mono">
        <span class="font-bold uppercase tracking-wider text-[10px]">{{ t('clampCardTitle') }}</span>
        <span>
          <template v-if="moldMotion.clamping_force_ton != null">
            <strong>{{ t('clampSetpointLabel') }}:</strong> {{ moldMotion.clamping_force_ton }} t
          </template>
          <template v-if="moldMotion.required_clamp_ton != null">
            · <strong>{{ t('clampRequiredLabel') }}:</strong> {{ moldMotion.required_clamp_ton }} t
          </template>
          <template v-if="moldMotion.estimated_cavity_pressure != null">
            · <strong>{{ t('clampCavityPressureLabel') }}:</strong> {{ moldMotion.estimated_cavity_pressure }} {{ moldMotion.pressure_unit || 'MPa' }}
          </template>
          <template v-if="moldMotion.clamp_status">
            · [{{ moldMotion.clamp_status }}]
          </template>
        </span>
      </div>
      <ul v-if="moldMotion.warnings?.length" class="mt-1 mb-0 pl-4 list-disc text-slate-700 space-y-0.5">
        <li v-for="(w, idx) in moldMotion.warnings" :key="idx">{{ w }}</li>
      </ul>
    </div>

    <!-- Parameter Grid -->
    <div class="grid grid-cols-2 gap-2.5">
      <div v-for="g in grouped" :key="g.id" class="border border-slate-300 rounded p-2 break-inside-avoid">
        <div class="font-bold uppercase text-[10px] tracking-wider border-b border-slate-300 pb-1 mb-1">
          {{ g.title }}
        </div>
        <table class="w-full text-[11px] border-collapse">
          <tbody>
            <tr v-for="item in g.items" :key="item.key" class="border-b border-slate-100 last:border-0">
              <td class="py-0.5 font-mono font-bold w-16">{{ item.key }}</td>
              <td class="py-0.5 text-slate-600">{{ item.label }}</td>
              <td class="py-0.5 text-right font-mono font-bold">
                {{ item.value }} <span class="font-normal text-slate-500">{{ item.unit }}</span>
              </td>
              <td v-if="tolBands" class="py-0.5 pl-1.5 text-right font-mono text-[10px] text-slate-500 w-14">
                {{ item.tol || '' }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- P1-3: Hot Runner Multi-Zone Matrix & Sequential Valve Gate Timing -->
    <div v-if="hrSchedule && hrSchedule.zones_count > 0" class="mt-3 grid grid-cols-1 gap-2 break-inside-avoid">
      <div class="border border-slate-300 rounded p-2">
        <div class="flex items-center justify-between border-b border-slate-300 pb-1 mb-1.5">
          <span class="font-bold uppercase text-[10px] tracking-wider">
            {{ t('hrScheduleTitle') }} ({{ hrSchedule.zones_count }} Zones · {{ hrSchedule.tip_type.toUpperCase() }})
          </span>
          <span class="font-mono text-[10.5px]">
            <strong>{{ t('hrManifoldLabel') }}:</strong> {{ hrSchedule.manifold_temp_c }}°C ·
            <strong>{{ t('hrDropLabel') }}:</strong> {{ hrSchedule.drop_temp_c }}°C
            <template v-if="tolBands"> (±{{ tolBands.hot_runner_temp_tol_c }}°C)</template>
          </span>
        </div>
        <div class="grid grid-cols-8 gap-1 font-mono text-[10.5px]">
          <div
            v-for="(lbl, idx) in hrSchedule.zone_labels"
            :key="lbl"
            class="border border-slate-200 rounded px-1.5 py-0.5 flex items-center justify-between bg-slate-50"
          >
            <span class="font-bold">{{ lbl }}</span>
            <span>{{ hrSchedule.zone_temps_c[idx] }}°C</span>
          </div>
        </div>
      </div>

      <div
        v-if="hrSchedule.valve_count > 0 && hrSchedule.valve_open_mm?.length"
        class="border border-slate-300 rounded p-2"
      >
        <div class="font-bold uppercase text-[10px] tracking-wider border-b border-slate-300 pb-1 mb-1">
          {{ t('valveScheduleTitle') }} ({{ hrSchedule.valve_mode?.toUpperCase() || 'SYNC' }})
        </div>
        <table class="w-full text-[10.5px] font-mono border-collapse">
          <thead>
            <tr class="border-b border-slate-200 text-left text-slate-600">
              <th class="py-0.5">Gate</th>
              <th class="py-0.5 text-right">{{ t('valveOpenCol') }}</th>
              <th class="py-0.5 text-right">{{ t('valveCloseCol') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="(vlbl, idx) in hrSchedule.valve_labels || []"
              :key="vlbl"
              class="border-b border-slate-100 last:border-0"
            >
              <td class="py-0.5 font-bold">{{ vlbl }}</td>
              <td class="py-0.5 text-right">{{ hrSchedule.valve_open_mm?.[idx] ?? '-' }} mm</td>
              <td class="py-0.5 text-right">{{ hrSchedule.valve_close_s?.[idx] ?? '-' }} s</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Controlled-Trial Rollback Box (when present on optimize sheet) -->
    <div
      v-if="run.response.thinking?.trial_contract"
      class="mt-3 p-2 border border-slate-400 rounded bg-slate-50 text-[10.5px] break-inside-avoid space-y-1"
    >
      <div class="font-bold uppercase tracking-wider">
        {{ t('trialContractTitle') }} ({{ run.response.thinking.trial_contract.status }})
      </div>
      <div v-if="run.response.thinking.trial_contract.stop_conditions?.length">
        <strong>{{ t('trialStopTitle') }}:</strong>
        {{ run.response.thinking.trial_contract.stop_conditions.slice(0, 2).join(' ') }}
      </div>
      <div>
        <strong>{{ t('trialRollbackTitle') }}:</strong>
        {{ run.response.thinking.trial_contract.rollback_summary }}
      </div>
    </div>

    <!-- Operator Sign-off Footer -->
    <div class="mt-4 pt-3 border-t border-slate-400 grid grid-cols-3 gap-4 text-[11px]">
      <div>Process Engineer: ___________________</div>
      <div>Mold Tech / QA: ___________________</div>
      <div class="text-right text-slate-500">{{ t('sheetGeneratedBy') }}</div>
    </div>
  </section>
</template>
