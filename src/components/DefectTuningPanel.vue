<script setup lang="ts">
import { computed, ref } from 'vue'
import { ChevronDown, ChevronRight, Gauge, Sparkles, X } from 'lucide-vue-next'
import type { DefectLevel, FieldMeasurements, PressureUnit, SelectedDefect } from '../types/aicraft'
import { DEFECT_BY_CODE, DEFECT_CATEGORIES, DEFECT_DEFINITIONS, type DefectCategory } from '../data/defects'
import { useI18n } from '../i18n'

const props = defineProps<{
  selectedDefects: SelectedDefect[]
  measurements: FieldMeasurements
  pressureUnit: PressureUnit
  loading: boolean
}>()

const emit = defineEmits<{
  (e: 'update:selectedDefects', val: SelectedDefect[]): void
  (e: 'update:measurements', val: FieldMeasurements): void
  (e: 'runOptimize'): void
}>()

const { t, locale } = useI18n()
const activeCat = ref<'hot' | DefectCategory>('hot')
const showMeasurements = ref(false)

const filteredDefects = computed(() => {
  if (activeCat.value === 'hot') {
    return DEFECT_DEFINITIONS.filter((d) => d.hot)
  }
  return DEFECT_DEFINITIONS.filter((d) => d.category === activeCat.value)
})

const levels: { id: DefectLevel; en: string; zh: string; cls: string }[] = [
  { id: 'mild', en: 'Mild', zh: '轻微', cls: 'bg-sky-500/15 text-sky-400 border-sky-500/35' },
  { id: 'moderate', en: 'Moderate', zh: '中等', cls: 'bg-amber-500/15 text-amber-400 border-amber-500/35' },
  { id: 'severe', en: 'Severe', zh: '严重', cls: 'bg-orange-500/15 text-orange-400 border-orange-500/35' },
  { id: 'critical', en: 'Critical', zh: '极重', cls: 'bg-rose-500/15 text-rose-400 border-rose-500/35' },
]

function isSelected(code: string): boolean {
  return props.selectedDefects.some((d) => d.desc === code)
}

function toggleDefect(code: string) {
  if (isSelected(code)) {
    emit(
      'update:selectedDefects',
      props.selectedDefects.filter((d) => d.desc !== code),
    )
  } else {
    emit('update:selectedDefects', [...props.selectedDefects, { desc: code, level: 'moderate' }])
  }
}

function setLevel(code: string, level: DefectLevel) {
  emit(
    'update:selectedDefects',
    props.selectedDefects.map((d) => (d.desc === code ? { ...d, level } : d)),
  )
}

function removeDefect(code: string) {
  emit(
    'update:selectedDefects',
    props.selectedDefects.filter((d) => d.desc !== code),
  )
}

function updateMeasure(key: keyof FieldMeasurements, raw: string) {
  const next = { ...props.measurements }
  const num = raw.trim() === '' ? undefined : Number(raw)
  next[key] = num !== undefined && !Number.isNaN(num) ? num : undefined
  emit('update:measurements', next)
}
</script>

<template>
  <div class="hmi-panel p-4 space-y-3">
    <div>
      <div class="flex items-center justify-between">
        <h3 class="text-xs font-semibold uppercase tracking-wider text-[var(--hmi-text-muted)]">
          {{ t('defectSection') }}
        </h3>
        <span class="text-[11px] font-mono-num text-[var(--hmi-text-soft)]">25 Codes</span>
      </div>
      <p class="text-[11.5px] text-[var(--hmi-text-soft)] mt-0.5 mb-0">
        {{ t('defectSub') }}
      </p>
    </div>

    <!-- Category Pills -->
    <div class="flex flex-wrap gap-1">
      <button
        type="button"
        class="px-2 py-1 rounded text-[11px] font-medium transition-colors cursor-pointer"
        :class="
          activeCat === 'hot'
            ? 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-300 border border-cyan-500/35'
            : 'bg-[var(--hmi-surface-2)] text-[var(--hmi-text-muted)] border border-[var(--hmi-border)] hover:text-[var(--hmi-text)]'
        "
        @click="activeCat = 'hot'"
      >
        {{ locale === 'zh' ? '高频缺陷' : 'Common' }}
      </button>
      <button
        v-for="cat in DEFECT_CATEGORIES"
        :key="cat.id"
        type="button"
        class="px-2 py-1 rounded text-[11px] font-medium transition-colors cursor-pointer"
        :class="
          activeCat === cat.id
            ? 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-300 border border-cyan-500/35'
            : 'bg-[var(--hmi-surface-2)] text-[var(--hmi-text-muted)] border border-[var(--hmi-border)] hover:text-[var(--hmi-text)]'
        "
        @click="activeCat = cat.id"
      >
        {{ locale === 'zh' ? cat.zh : cat.en }}
      </button>
    </div>

    <!-- Defect Chips Grid -->
    <div class="grid grid-cols-2 gap-1.5">
      <button
        v-for="def in filteredDefects"
        :key="def.code"
        type="button"
        class="text-left px-2.5 py-2 rounded-lg border transition-all cursor-pointer"
        :class="
          isSelected(def.code)
            ? 'bg-amber-500/15 border-amber-500/50 text-[var(--hmi-text)] shadow-sm'
            : 'bg-[var(--hmi-surface-2)] border-[var(--hmi-border)] text-[var(--hmi-text-muted)] hover:border-[var(--hmi-border-strong)] hover:text-[var(--hmi-text)]'
        "
        @click="toggleDefect(def.code)"
      >
        <div class="flex items-center justify-between gap-1">
          <span class="text-xs font-semibold truncate">{{ locale === 'zh' ? def.zh : def.en }}</span>
          <span class="w-1.5 h-1.5 rounded-full shrink-0" :class="isSelected(def.code) ? 'bg-amber-400' : 'bg-slate-500/30'"></span>
        </div>
        <div class="text-[10px] font-mono-num text-[var(--hmi-text-soft)] truncate mt-0.5">
          {{ def.code }}
        </div>
      </button>
    </div>

    <!-- Active Selected Defects + Severity Controls -->
    <div v-if="selectedDefects.length" class="space-y-2 pt-2 border-t border-[var(--hmi-border)]">
      <div
        v-for="sel in selectedDefects"
        :key="sel.desc"
        class="p-2.5 rounded-lg bg-[var(--hmi-surface-2)] border border-amber-500/30"
      >
        <div class="flex items-center justify-between gap-2 mb-1.5">
          <div class="flex items-center gap-1.5 min-w-0">
            <span class="text-xs font-semibold text-[var(--hmi-text)] truncate">
              {{ locale === 'zh' ? DEFECT_BY_CODE[sel.desc]?.zh || sel.desc : DEFECT_BY_CODE[sel.desc]?.en || sel.desc }}
            </span>
            <span class="text-[10px] font-mono-num text-[var(--hmi-text-soft)]">{{ sel.desc }}</span>
          </div>
          <button
            type="button"
            class="p-0.5 rounded text-[var(--hmi-text-soft)] hover:text-rose-400 cursor-pointer"
            @click="removeDefect(sel.desc)"
          >
            <X class="w-3.5 h-3.5" />
          </button>
        </div>
        <div class="grid grid-cols-4 gap-1">
          <button
            v-for="lv in levels"
            :key="lv.id"
            type="button"
            class="py-1 rounded border text-[11px] font-medium transition-colors cursor-pointer"
            :class="
              sel.level === lv.id
                ? lv.cls
                : 'border-[var(--hmi-border)] bg-transparent text-[var(--hmi-text-soft)] hover:text-[var(--hmi-text)]'
            "
            @click="setLevel(sel.desc, lv.id)"
          >
            {{ locale === 'zh' ? lv.zh : lv.en }}
          </button>
        </div>
      </div>
    </div>

    <!-- Collapsible Actual Machine Readings (6 Optional Measurements) -->
    <div class="pt-2 border-t border-[var(--hmi-border)]">
      <button
        type="button"
        class="flex items-center justify-between w-full text-left text-[11.5px] font-medium text-[var(--hmi-text-muted)] hover:text-[var(--hmi-text)] cursor-pointer"
        @click="showMeasurements = !showMeasurements"
      >
        <span class="inline-flex items-center gap-1.5">
          <Gauge class="w-3.5 h-3.5 text-cyan-500" />
          {{ t('measurementsToggle') }}
        </span>
        <component :is="showMeasurements ? ChevronDown : ChevronRight" class="w-3.5 h-3.5" />
      </button>

      <div v-if="showMeasurements" class="grid grid-cols-2 gap-2 mt-2.5">
        <label class="block">
          <span class="text-[10.5px] text-[var(--hmi-text-soft)]">{{ t('mActualMoldTemp') }}</span>
          <input
            type="number"
            step="0.5"
            class="hmi-input font-mono-num mt-0.5"
            placeholder="60"
            :value="measurements.actual_mould_temp ?? ''"
            @input="updateMeasure('actual_mould_temp', ($event.target as HTMLInputElement).value)"
          />
        </label>
        <label class="block">
          <span class="text-[10.5px] text-[var(--hmi-text-soft)]">
            {{ t('mPeakPressure') }} ({{ pressureUnit }})
          </span>
          <input
            type="number"
            step="1"
            class="hmi-input font-mono-num mt-0.5"
            placeholder="95"
            :value="measurements.actual_injection_peak_pressure ?? ''"
            @input="updateMeasure('actual_injection_peak_pressure', ($event.target as HTMLInputElement).value)"
          />
        </label>
        <label class="block">
          <span class="text-[10.5px] text-[var(--hmi-text-soft)]">{{ t('mFastSpeed') }}</span>
          <input
            type="number"
            step="1"
            class="hmi-input font-mono-num mt-0.5"
            placeholder="56"
            :value="measurements.actual_fast_injection_speed ?? ''"
            @input="updateMeasure('actual_fast_injection_speed', ($event.target as HTMLInputElement).value)"
          />
        </label>
        <label class="block">
          <span class="text-[10.5px] text-[var(--hmi-text-soft)]">{{ t('mCushion') }}</span>
          <input
            type="number"
            step="0.5"
            class="hmi-input font-mono-num mt-0.5"
            placeholder="12"
            :value="measurements.min_buffer_position ?? ''"
            @input="updateMeasure('min_buffer_position', ($event.target as HTMLInputElement).value)"
          />
        </label>
        <label class="block">
          <span class="text-[10.5px] text-[var(--hmi-text-soft)]">{{ t('mVpPos') }}</span>
          <input
            type="number"
            step="0.5"
            class="hmi-input font-mono-num mt-0.5"
            placeholder="15"
            :value="measurements.actual_vp_position ?? ''"
            @input="updateMeasure('actual_vp_position', ($event.target as HTMLInputElement).value)"
          />
        </label>
        <label class="block">
          <span class="text-[10.5px] text-[var(--hmi-text-soft)]">{{ t('mPartWeight') }}</span>
          <input
            type="number"
            step="0.1"
            class="hmi-input font-mono-num mt-0.5"
            placeholder="24"
            :value="measurements.actual_product_weight ?? ''"
            @input="updateMeasure('actual_product_weight', ($event.target as HTMLInputElement).value)"
          />
        </label>
      </div>
    </div>

    <!-- Primary Optimize CTA -->
    <div class="pt-1">
      <button
        type="button"
        :disabled="loading || selectedDefects.length === 0"
        class="w-full py-2.5 px-4 rounded-lg font-semibold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-sm"
        @click="emit('runOptimize')"
      >
        <Sparkles class="w-4 h-4" />
        {{
          loading
            ? t('runningCalc')
            : selectedDefects.length === 0
              ? t('selectDefectFirst')
              : t('runOptimize')
        }}
      </button>
      <p class="text-[10.5px] text-center text-[var(--hmi-text-soft)] mt-1.5 mb-0">
        {{ t('runOptimizeHint') }}
      </p>
    </div>
  </div>
</template>
