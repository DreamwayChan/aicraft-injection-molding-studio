<script setup lang="ts">
import { computed } from 'vue'
import { activeMachine, activeMold, activePolymer, studioState } from '../stores/studio'
import { useI18n } from '../i18n'
import { PARAM_GROUPS_ORDER, classifyParamGroup, getParamLabel, normalizeUnitDisplay } from '../data/paramCatalog'

const { t, locale } = useI18n()

const run = computed(() => studioState.currentRun)

const grouped = computed(() => {
  if (!run.value) return []
  const params = run.value.response.parameters || []
  return PARAM_GROUPS_ORDER.map((g) => ({
    id: g.id,
    title: g.labels[locale.value] || g.labels.en,
    items: params
      .filter((p) => classifyParamGroup(p.key, p.group) === g.id)
      .map((p) => ({
        key: p.key,
        label: getParamLabel(p.key, locale.value, p.name),
        value: typeof p.value === 'number' ? Number(p.value.toFixed(2)) : p.value,
        unit: normalizeUnitDisplay(p.unit || ''),
      })),
  })).filter((g) => g.items.length > 0)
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
      </div>
    </div>

    <!-- Machine / Mold / Material Spec Bar -->
    <div class="grid grid-cols-3 gap-2 mb-3 border border-slate-300 rounded p-2 text-[11px]">
      <div>
        <div class="font-bold uppercase text-[10px] text-slate-500">{{ t('machineLabel') }}</div>
        <div class="font-semibold">{{ run.machineLabel }}</div>
        <div class="text-slate-600">
          Stroke: {{ activeMachine?.injector_max_injection_stroke_mm ?? '-' }} mm ·
          Zones: {{ activeMachine?.machine_barrel_temperature_stage ?? 5 }}
        </div>
      </div>
      <div>
        <div class="font-bold uppercase text-[10px] text-slate-500">{{ t('moldLabel') }}</div>
        <div class="font-semibold">{{ run.moldLabel }}</div>
        <div class="text-slate-600">
          Wall: {{ activeMold?.product_ave_thickness ?? '-' }} mm ·
          Shot: {{ activeMold?.target_shot_weight_g ?? '-' }} g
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
            </tr>
          </tbody>
        </table>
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
