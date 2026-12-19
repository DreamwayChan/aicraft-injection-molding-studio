<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  AlertTriangle,
  ArrowRight,
  ChevronDown,
  ChevronRight,
  Code2,
  Database,
  ExternalLink,
  Play,
  Printer,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-vue-next'
import {
  activeMachine,
  activeMold,
  effectiveShotWeightPreview,
  executeFirstShot,
  executeOptimize,
  loadShowcaseCase,
  openKeyModal,
  selectAssets,
  setActiveTab,
  showToast,
  studioState,
  triggerPrintSetupSheet,
} from '../stores/studio'
import { SHOWCASE_CASES } from '../data/presets'
import { useI18n } from '../i18n'
import { GITHUB_STUDIO_URL } from '../constants/links'
import { trackStudioEvent } from '../services/analytics'
import GithubIcon from './GithubIcon.vue'
import ScrewStrokeSvg from './viz/ScrewStrokeSvg.vue'
import BarrelThermalBar from './viz/BarrelThermalBar.vue'
import InjectionStepChart from './viz/InjectionStepChart.vue'
import ClampingForceCard from './viz/ClampingForceCard.vue'
import ThinkingPanel from './viz/ThinkingPanel.vue'
import ParameterMatrix from './ParameterMatrix.vue'
import DefectTuningPanel from './DefectTuningPanel.vue'

const { t, locale } = useI18n()
const showRunAdvanced = ref(false)

const currentResponse = computed(() => studioState.currentRun?.response ?? null)

const effectiveWall = computed({
  get: () => studioState.overrides.product_ave_thickness ?? activeMold.value?.product_ave_thickness ?? 2.0,
  set: (v: number) => {
    studioState.overrides.product_ave_thickness = Number.isNaN(v) ? undefined : v
  },
})

const effectiveScrew = computed({
  get: () => studioState.overrides.injector_screw_diameter_mm ?? activeMachine.value?.injector_screw_diameter_mm ?? 40,
  set: (v: number) => {
    studioState.overrides.injector_screw_diameter_mm = Number.isNaN(v) ? undefined : v
  },
})

const effectiveShot = computed({
  get: () => effectiveShotWeightPreview.value ?? '',
  set: (v: string | number) => {
    const n = Number(v)
    studioState.overrides.target_shot_weight_g = v === '' || Number.isNaN(n) ? undefined : n
  },
})

const effectiveFlow = computed({
  get: () => studioState.overrides.product_max_length ?? activeMold.value?.product_max_length ?? '',
  set: (v: string | number) => {
    const n = Number(v)
    studioState.overrides.product_max_length = v === '' || Number.isNaN(n) ? undefined : n
  },
})

const effectiveClamp = computed({
  get: () => studioState.overrides.machine_clamp_force_ton ?? activeMachine.value?.machine_clamp_force_ton ?? '',
  set: (v: string | number) => {
    const n = Number(v)
    studioState.overrides.machine_clamp_force_ton = v === '' || Number.isNaN(n) ? undefined : n
  },
})

const effectiveProjectedArea = computed({
  get: () => studioState.overrides.projected_area_cm2 ?? activeMold.value?.projected_area_cm2 ?? '',
  set: (v: string | number) => {
    const n = Number(v)
    studioState.overrides.projected_area_cm2 = v === '' || Number.isNaN(n) ? undefined : n
  },
})

const effectiveRunnerArea = computed({
  get: () => studioState.overrides.runner_projected_area_cm2 ?? activeMold.value?.runner_projected_area_cm2 ?? '',
  set: (v: string | number) => {
    const n = Number(v)
    studioState.overrides.runner_projected_area_cm2 = v === '' || Number.isNaN(n) ? undefined : n
  },
})

const effectivePartGeometry = computed({
  get: () => studioState.overrides.part_geometry ?? activeMold.value?.part_geometry ?? 'plate',
  set: (v: string) => {
    studioState.overrides.part_geometry = v === 'cylinder' ? 'cylinder' : v === 'plate' ? 'plate' : undefined
  },
})

const shotMissing = computed(() => {
  const val = effectiveShotWeightPreview.value
  return !val || val <= 0
})

function handleAdoptNext() {
  studioState.selectedDefects = []
  showToast(t('adoptedToast'))
}

function generateFreshJobId() {
  const d = new Date()
  const code = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}-${String(Math.floor(Math.random() * 900 + 100))}`
  selectAssets({ jobId: `JOB-${code}` })
}
</script>

<template>
  <div class="h-full overflow-y-auto pb-20 md:pb-6">
    <div class="max-w-[1620px] mx-auto p-3 sm:p-4 space-y-3">
      <!-- Showcase Banner (Shown when viewing precomputed demo data) -->
      <div
        v-if="studioState.isShowcaseMode"
        class="rounded-xl border border-cyan-500/35 bg-gradient-to-r from-cyan-500/12 via-blue-500/10 to-indigo-500/10 p-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3"
      >
        <div class="space-y-1">
          <div class="flex flex-wrap items-center gap-2">
            <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-600 dark:text-cyan-300 text-[10.5px] font-mono-num font-bold uppercase">
              <Sparkles class="w-3 h-3" />
              {{ t('statusDemo') }}
            </span>
            <a
              :href="GITHUB_STUDIO_URL"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border border-[var(--hmi-border-strong)] bg-[var(--hmi-surface)]/80 hover:border-cyan-500/50 text-[10.5px] font-mono-num font-semibold text-[var(--hmi-text-muted)] hover:text-cyan-600 dark:hover:text-cyan-300 transition-colors"
              :title="t('githubTooltip')"
              @click="trackStudioEvent('studio_github_click', { location: 'showcase_banner' })"
            >
              <GithubIcon class="w-3 h-3" />
              <span>{{ t('openSourceBadge') }}</span>
              <ExternalLink class="w-2.5 h-2.5 opacity-75" />
            </a>
            <h2 class="text-sm font-bold text-[var(--hmi-text)] m-0">
              {{ t('showcaseBannerTitle') }}
            </h2>
          </div>
          <p class="text-xs text-[var(--hmi-text-muted)] m-0 max-w-3xl">
            {{ t('showcaseBannerBody') }}
          </p>

          <!-- Showcase Preset Switcher -->
          <div class="flex flex-wrap items-center gap-1.5 pt-1.5">
            <span class="text-[11px] font-mono-num text-[var(--hmi-text-soft)] mr-1">
              {{ t('switchDemoCase') }}
            </span>
            <button
              v-for="sc in SHOWCASE_CASES"
              :key="sc.id"
              type="button"
              class="px-2.5 py-1 rounded-md text-xs font-medium border transition-all cursor-pointer"
              :class="
                studioState.activeShowcaseId === sc.id
                  ? 'bg-cyan-500 text-slate-950 border-cyan-400 font-semibold'
                  : 'bg-[var(--hmi-surface)] border-[var(--hmi-border-strong)] text-[var(--hmi-text-muted)] hover:text-[var(--hmi-text)]'
              "
              @click="loadShowcaseCase(sc.id, studioState.activeShowcaseStage, true)"
            >
              {{ sc.labels[locale] || sc.labels.en }}
            </button>

            <div class="inline-flex items-center p-0.5 rounded-md bg-[var(--hmi-surface)] border border-[var(--hmi-border-strong)] ml-1 text-[11px] font-mono-num">
              <button
                type="button"
                class="px-2 py-0.5 rounded cursor-pointer"
                :class="studioState.activeShowcaseStage === 't1' ? 'bg-cyan-500/20 text-cyan-600 dark:text-cyan-300 font-bold' : 'text-[var(--hmi-text-soft)]'"
                @click="loadShowcaseCase(studioState.activeShowcaseId, 't1', true)"
              >
                {{ t('demoT1Btn') }}
              </button>
              <button
                type="button"
                class="px-2 py-0.5 rounded cursor-pointer"
                :class="studioState.activeShowcaseStage === 't2' ? 'bg-amber-500/20 text-amber-600 dark:text-amber-300 font-bold' : 'text-[var(--hmi-text-soft)]'"
                @click="loadShowcaseCase(studioState.activeShowcaseId, 't2', true)"
              >
                {{ t('demoT2Btn') }}
              </button>
            </div>
          </div>
        </div>

        <button
          v-if="!studioState.apiKey"
          type="button"
          class="shrink-0 px-4 py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs inline-flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
          @click="openKeyModal('claim')"
        >
          {{ t('tryOwnMoldCta') }}
          <ArrowRight class="w-4 h-4" />
        </button>
      </div>

      <!-- Error Alert -->
      <div
        v-if="studioState.calcError"
        class="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 flex items-start justify-between gap-3 text-xs text-rose-600 dark:text-rose-300"
      >
        <div class="flex items-start gap-2">
          <AlertTriangle class="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <span class="font-mono-num font-bold mr-2">[{{ studioState.calcErrorCode || 'ERROR' }}]</span>
            <span>{{ studioState.calcError }}</span>
          </div>
        </div>
        <button
          v-if="studioState.calcErrorCode === 'QUOTA_EXCEEDED' || studioState.calcErrorCode === 'UNAUTHENTICATED'"
          type="button"
          class="shrink-0 px-2.5 py-1 rounded bg-rose-500 text-white font-semibold text-[11px] cursor-pointer"
          @click="openKeyModal('key')"
        >
          {{ t('configureKey') }}
        </button>
      </div>

      <!-- Main Dual-Column Industrial Cockpit -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-start">
        <!-- LEFT COLUMN (4 cols): Asset Selector + Quick Physics Overrides + Defect Loop -->
        <div class="lg:col-span-4 xl:col-span-4 space-y-3.5">
          <!-- Setup & First-Shot Card -->
          <div class="hmi-panel p-4 space-y-3">
            <div class="flex items-center justify-between gap-2">
              <h3 class="text-xs font-semibold uppercase tracking-wider text-[var(--hmi-text-muted)]">
                {{ t('assetsSection') }}
              </h3>
              <button
                type="button"
                class="inline-flex items-center gap-1 text-[11px] font-medium text-cyan-600 dark:text-cyan-400 hover:underline cursor-pointer"
                @click="setActiveTab('vault')"
              >
                <Database class="w-3 h-3" />
                {{ t('manageAssets') }}
              </button>
            </div>

            <!-- Job ID -->
            <div>
              <div class="flex items-center justify-between">
                <label class="text-[11px] font-medium text-[var(--hmi-text-muted)]">
                  {{ t('jobIdLabel') }}
                </label>
                <button
                  type="button"
                  class="text-[10.5px] text-cyan-500 hover:underline inline-flex items-center gap-0.5 cursor-pointer"
                  @click="generateFreshJobId"
                >
                  <RotateCcw class="w-2.5 h-2.5" />
                  {{ t('jobIdNew') }}
                </button>
              </div>
              <input
                type="text"
                class="hmi-input font-mono-num mt-1"
                :value="studioState.activeJobId"
                @input="selectAssets({ jobId: ($event.target as HTMLInputElement).value })"
              />
            </div>

            <!-- Asset Pickers -->
            <div class="space-y-2">
              <label class="block">
                <span class="text-[11px] text-[var(--hmi-text-soft)]">{{ t('machineLabel') }}</span>
                <select
                  class="hmi-input mt-0.5"
                  :value="studioState.activeMachineId"
                  @change="selectAssets({ machineId: ($event.target as HTMLSelectElement).value })"
                >
                  <option v-for="m in studioState.machines" :key="m.id" :value="m.id">
                    {{ m.machine_serial_no }} · {{ m.machine_clamp_force_ton ?? '?' }}T · Ø{{ m.injector_screw_diameter_mm }}mm ({{ m.power_method || 'hyd' }})
                  </option>
                </select>
              </label>

              <label class="block">
                <span class="text-[11px] text-[var(--hmi-text-soft)]">{{ t('moldLabel') }}</span>
                <select
                  class="hmi-input mt-0.5"
                  :value="studioState.activeMoldId"
                  @change="selectAssets({ moldId: ($event.target as HTMLSelectElement).value })"
                >
                  <option v-for="mo in studioState.molds" :key="mo.id" :value="mo.id">
                    {{ mo.mold_no }} · {{ mo.product_name || 'Part' }} ({{ mo.product_ave_thickness }}mm)
                  </option>
                </select>
              </label>

              <label class="block">
                <span class="text-[11px] text-[var(--hmi-text-soft)]">{{ t('polymerLabel') }}</span>
                <select
                  class="hmi-input mt-0.5"
                  :value="studioState.activePolymerId"
                  @change="selectAssets({ polymerId: ($event.target as HTMLSelectElement).value })"
                >
                  <option v-for="p in studioState.polymers" :key="p.id" :value="p.id">
                    {{ p.polymer_abbreviation }} {{ p.polymer_trademark ? `· ${p.polymer_trademark}` : '' }}
                  </option>
                </select>
              </label>
            </div>

            <!-- Core Physics Quick Overrides -->
            <div class="pt-2.5 border-t border-[var(--hmi-border)] space-y-2">
              <div class="text-[11px] font-semibold uppercase tracking-wider text-[var(--hmi-text-soft)]">
                {{ t('quickParams') }}
              </div>
              <div class="grid grid-cols-2 gap-2">
                <label class="block">
                  <span class="text-[10.5px] text-[var(--hmi-text-soft)]">{{ t('wallThickness') }} *</span>
                  <input
                    v-model.number="effectiveWall"
                    type="number"
                    step="0.1"
                    min="0.2"
                    max="49"
                    class="hmi-input font-mono-num mt-0.5"
                  />
                </label>
                <label class="block">
                  <span class="text-[10.5px] text-[var(--hmi-text-soft)]">{{ t('screwDiameter') }} *</span>
                  <input
                    v-model.number="effectiveScrew"
                    type="number"
                    step="1"
                    min="10"
                    class="hmi-input font-mono-num mt-0.5"
                  />
                </label>
                <label class="block col-span-2">
                  <div class="flex items-center justify-between">
                    <span class="text-[10.5px] font-medium text-cyan-600 dark:text-cyan-400">
                      {{ t('totalShotWeight') }}
                    </span>
                    <span v-if="activeMold?.single_cavity_part_weight_g" class="text-[10px] font-mono-num text-[var(--hmi-text-soft)]">
                      {{ activeMold.single_cavity_part_weight_g }}g × {{ activeMold.cavity_num || 1 }} + {{ activeMold.runner_weight || 0 }}g
                    </span>
                  </div>
                  <input
                    v-model="effectiveShot"
                    type="number"
                    step="0.5"
                    min="1"
                    class="hmi-input font-mono-num mt-0.5"
                    placeholder="56"
                  />
                </label>
                <label class="block">
                  <span class="text-[10.5px] text-[var(--hmi-text-soft)]">{{ t('flowLength') }}</span>
                  <input
                    v-model="effectiveFlow"
                    type="number"
                    step="5"
                    class="hmi-input font-mono-num mt-0.5"
                    placeholder="180"
                  />
                </label>
                <label class="block">
                  <span class="text-[10.5px] text-[var(--hmi-text-soft)]">{{ t('clampForce') }}</span>
                  <input
                    v-model="effectiveClamp"
                    type="number"
                    step="10"
                    class="hmi-input font-mono-num mt-0.5"
                    placeholder="160"
                  />
                </label>
              </div>

              <div
                v-if="shotMissing"
                class="rounded-md border border-amber-500/35 bg-amber-500/10 p-2 text-[11px] text-amber-600 dark:text-amber-300 flex items-start gap-1.5"
              >
                <AlertTriangle class="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>{{ t('shotWeightMissingWarn') }}</span>
              </div>

              <!-- Collapsible Run-Level Phase / Strategy / Stage Count Overrides -->
              <div class="pt-1">
                <button
                  type="button"
                  class="flex items-center justify-between w-full text-left text-[11px] font-medium text-[var(--hmi-text-muted)] hover:text-[var(--hmi-text)] cursor-pointer"
                  @click="showRunAdvanced = !showRunAdvanced"
                >
                  <span class="inline-flex items-center gap-1.5">
                    <SlidersHorizontal class="w-3.5 h-3.5 text-cyan-500" />
                    <span>{{ t('runAdvancedOverrides') }}</span>
                  </span>
                  <component :is="showRunAdvanced ? ChevronDown : ChevronRight" class="w-3.5 h-3.5" />
                </button>

                <div v-if="showRunAdvanced" class="grid grid-cols-2 gap-2 mt-2">
                  <label class="block">
                    <span class="text-[10.5px] text-[var(--hmi-text-soft)]">{{ t('fTrialPhase') }}</span>
                    <select v-model="studioState.overrides.phase" class="hmi-input font-mono-num mt-0.5">
                      <option :value="undefined">Auto (T1 / T2 / T3)</option>
                      <option value="T1">T1</option>
                      <option value="T2">T2</option>
                      <option value="T3">T3</option>
                      <option value="OQ">OQ</option>
                      <option value="PQ">PQ</option>
                    </select>
                  </label>
                  <label class="block">
                    <span class="text-[10.5px] text-[var(--hmi-text-soft)]">{{ t('fInitStrategy') }}</span>
                    <select v-model="studioState.overrides.init_strategy" class="hmi-input font-mono-num mt-0.5">
                      <option :value="undefined">profile (Default)</option>
                      <option value="profile">profile</option>
                      <option value="auto">auto</option>
                      <option value="midpoint">midpoint</option>
                      <option value="legacy">legacy</option>
                    </select>
                  </label>
                  <label class="block">
                    <span class="text-[10.5px] text-[var(--hmi-text-soft)]">{{ t('mActualMoldTemp') }}</span>
                    <input
                      v-model.number="studioState.overrides.actual_mould_temp"
                      type="number"
                      step="0.5"
                      class="hmi-input font-mono-num mt-0.5"
                      placeholder="60"
                    />
                  </label>
                  <label class="block">
                    <span class="text-[10.5px] text-[var(--hmi-text-soft)]">{{ t('fDoseEfficiency') }}</span>
                    <input
                      v-model.number="studioState.overrides.dose_efficiency"
                      type="number"
                      step="0.01"
                      min="0.5"
                      max="1.0"
                      class="hmi-input font-mono-num mt-0.5"
                      placeholder="0.92"
                    />
                  </label>
                  <label class="block">
                    <span class="text-[10.5px] text-[var(--hmi-text-soft)]">{{ t('fProjectedArea') }}</span>
                    <input
                      v-model="effectiveProjectedArea"
                      type="number"
                      min="0"
                      step="5"
                      class="hmi-input font-mono-num mt-0.5"
                      placeholder="185"
                    />
                  </label>
                  <label class="block">
                    <span class="text-[10.5px] text-cyan-600 dark:text-cyan-400">{{ t('fRunnerProjectedArea') }}</span>
                    <input
                      v-model="effectiveRunnerArea"
                      type="number"
                      min="0"
                      step="1"
                      class="hmi-input font-mono-num mt-0.5"
                      placeholder="25"
                    />
                  </label>
                  <label class="block col-span-2">
                    <span class="text-[10.5px] text-cyan-600 dark:text-cyan-400">{{ t('fPartGeometry') }}</span>
                    <select v-model="effectivePartGeometry" class="hmi-input mt-0.5">
                      <option value="plate">{{ t('partGeometryPlate') }}</option>
                      <option value="cylinder">{{ t('partGeometryCylinder') }}</option>
                    </select>
                  </label>
                  <div class="col-span-2">
                    <span class="text-[10.5px] text-[var(--hmi-text-soft)]">{{ t('fForceStages') }}</span>
                    <div class="grid grid-cols-3 gap-1.5 mt-0.5">
                      <input
                        v-model.number="studioState.overrides.injection_stage"
                        type="number"
                        min="1"
                        max="6"
                        class="hmi-input font-mono-num"
                        placeholder="Inj (Auto)"
                      />
                      <input
                        v-model.number="studioState.overrides.holding_stage"
                        type="number"
                        min="1"
                        max="5"
                        class="hmi-input font-mono-num"
                        placeholder="Hold (Auto)"
                      />
                      <input
                        v-model.number="studioState.overrides.metering_stage"
                        type="number"
                        min="1"
                        max="4"
                        class="hmi-input font-mono-num"
                        placeholder="Meter (Auto)"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Compute First-Shot CTA -->
            <div>
              <button
                type="button"
                :disabled="studioState.loadingCalc"
                class="w-full py-2.5 px-4 rounded-lg font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50 bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-sm shadow-cyan-500/20"
                @click="executeFirstShot"
              >
                <Play class="w-4 h-4 fill-current" />
                {{ studioState.loadingCalc ? t('runningCalc') : t('runFirstShot') }}
              </button>
              <p class="text-[10.5px] text-center text-[var(--hmi-text-soft)] mt-1.5 mb-0">
                {{ t('runFirstShotHint') }}
              </p>
            </div>
          </div>

          <!-- Defect & Multi-Objective Tuning Panel -->
          <DefectTuningPanel
            v-model:selected-defects="studioState.selectedDefects"
            v-model:optimization-objective="studioState.optimizationObjective"
            v-model:opt-strategy="studioState.optStrategy"
            v-model:quality-guardrails="studioState.qualityGuardrails"
            v-model:max-cycle-time-s="studioState.maxCycleTimeS"
            v-model:target-yield-percent="studioState.targetYieldPercent"
            v-model:measurements="studioState.measurements"
            :pressure-unit="studioState.pressureUnit"
            :loading="studioState.loadingCalc"
            @run-optimize="executeOptimize"
          />
        </div>

        <!-- RIGHT COLUMN (8 cols): HMI Telemetry Display & Physics Whitebox -->
        <div v-if="currentResponse && studioState.currentRun" class="lg:col-span-8 xl:col-span-8 space-y-3.5">
          <!-- Result Header Action Strip -->
          <div class="hmi-panel px-4 py-3 flex flex-wrap items-center justify-between gap-2.5">
            <div class="flex flex-wrap items-center gap-2 min-w-0">
              <span
                class="px-2 py-0.5 rounded font-mono-num text-[11px] font-bold uppercase"
                :class="
                  studioState.currentRun.mode === 'optimize'
                    ? 'bg-amber-500/15 text-amber-600 dark:text-amber-300 border border-amber-500/35'
                    : 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-300 border border-cyan-500/35'
                "
              >
                {{ studioState.currentRun.phase }} ·
                {{
                  studioState.currentRun.mode === 'optimize'
                    ? t('badgeOptimize')
                    : t('badgeFirstShot')
                }}
              </span>
              <span class="font-mono-num text-xs font-semibold text-[var(--hmi-text)]">
                {{ studioState.currentRun.jobId }}
              </span>
              <span
                v-if="studioState.currentRun.objective && studioState.currentRun.objective !== 'defect_elimination'"
                class="px-2 py-0.5 rounded font-mono-num text-[10.5px] font-semibold uppercase bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border border-emerald-500/35"
              >
                {{ studioState.currentRun.objective.replace(/_/g, ' ') }}
              </span>
              <span
                v-if="currentResponse.process_no"
                class="text-[11px] font-mono-num text-[var(--hmi-text-soft)] hidden sm:inline"
              >
                · {{ t('processNoLabel') }}: {{ currentResponse.process_no }}
              </span>
            </div>

            <div class="flex flex-wrap items-center gap-1.5">
              <button
                v-if="studioState.currentRun.mode === 'optimize'"
                type="button"
                class="px-2.5 py-1.5 rounded-md border border-emerald-500/35 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                @click="handleAdoptNext"
              >
                {{ t('adoptNextRound') }}
              </button>
              <button
                type="button"
                class="px-2.5 py-1.5 rounded-md border border-[var(--hmi-border-strong)] bg-[var(--hmi-surface-2)] hover:border-cyan-500/50 text-[var(--hmi-text)] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                @click="studioState.apiDrawerOpen = true"
              >
                <Code2 class="w-3.5 h-3.5 text-cyan-500" />
                {{ t('exportApiCode') }}
              </button>
              <button
                type="button"
                class="px-2.5 py-1.5 rounded-md border border-[var(--hmi-border-strong)] bg-[var(--hmi-surface-2)] hover:border-cyan-500/50 text-[var(--hmi-text)] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                @click="triggerPrintSetupSheet"
              >
                <Printer class="w-3.5 h-3.5 text-cyan-500" />
                {{ t('printSheet') }}
              </button>
            </div>
          </div>

          <!-- 1. Interactive Screw Stroke & Cushion Map -->
          <ScrewStrokeSvg
            :response="currentResponse"
            :max-stroke-mm="activeMachine?.injector_max_injection_stroke_mm"
            :screw-diameter-mm="effectiveScrew"
            :previous-params="studioState.currentRun.previousParams"
          />

          <!-- 2. Barrel & Mold Thermal Profile -->
          <BarrelThermalBar
            :response="currentResponse"
            :previous-params="studioState.currentRun.previousParams"
          />

          <!-- 3. Dual-Domain Multi-Stage Injection & Packing Step Chart -->
          <InjectionStepChart
            :response="currentResponse"
            :pressure-unit="studioState.currentRun.pressureUnit"
            :previous-params="studioState.currentRun.previousParams"
          />

          <!-- 3b. Clamping Force & Cavity Pressure Telemetry -->
          <ClampingForceCard
            :response="currentResponse"
            :rated-clamp-ton="Number(effectiveClamp) || undefined"
            :previous-params="studioState.currentRun.previousParams"
          />

          <!-- 4. Categorized Machine Parameter Readout Matrix -->
          <ParameterMatrix
            :response="currentResponse"
            :previous-params="studioState.currentRun.previousParams"
          />

          <!-- 5. Explainable Physics & Safety Headroom Whitebox -->
          <ThinkingPanel :response="currentResponse" />
        </div>
      </div>
    </div>
  </div>
</template>
