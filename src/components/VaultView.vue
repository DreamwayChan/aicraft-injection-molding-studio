<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  BookOpen,
  ChevronDown,
  ChevronRight,
  Copy,
  Download,
  Edit3,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Upload,
  X,
  Zap,
} from 'lucide-vue-next'
import type { MachineAsset, MoldAsset, PartFeature, PolymerAsset } from '../types/aicraft'
import {
  COMMERCIAL_MACHINES,
  COMMERCIAL_MACHINE_BRANDS,
  toMachineAsset,
  type CommercialMachineSpec,
} from '../data/catalog/commercialMachines'
import {
  COMMERCIAL_POLYMERS,
  COMMERCIAL_POLYMER_FAMILIES,
  toPolymerAsset,
  type CommercialPolymerSpec,
} from '../data/catalog/commercialPolymers'
import { STANDARD_FILLERS, getFillerLabel } from '../data/catalog/standardFillers'
import {
  deleteMachine,
  deleteMold,
  deletePolymer,
  refreshVault,
  resetAllPresets,
  saveMachine,
  saveMold,
  savePolymer,
  selectAssets,
  setActiveTab,
  showToast,
  studioState,
} from '../stores/studio'
import { exportWorkspaceJson, importWorkspaceJson } from '../services/db'
import { computeDerivedGateAreaCm2, computeEffectiveShotWeight } from '../services/api'
import { useI18n } from '../i18n'

const { t, locale } = useI18n()

type VaultTab = 'machines' | 'molds' | 'polymers'
const activeSubTab = ref<VaultTab>('molds')
const showAdvanced = ref(false)
const fileInput = ref<HTMLInputElement | null>(null)

// Commercial Catalog Modal state
const catalogKind = ref<'polymers' | 'machines' | null>(null)
const catalogQuery = ref('')
const catalogFilter = ref('ALL')

const filteredCatalogPolymers = computed(() => {
  const q = catalogQuery.value.trim().toLowerCase()
  return COMMERCIAL_POLYMERS.filter((item) => {
    if (catalogFilter.value !== 'ALL' && item.family !== catalogFilter.value) return false
    if (!q) return true
    return (
      item.abbreviation.toLowerCase().includes(q) ||
      item.supplier.toLowerCase().includes(q) ||
      item.grade.toLowerCase().includes(q) ||
      item.application.toLowerCase().includes(q)
    )
  })
})

const filteredCatalogMachines = computed(() => {
  const q = catalogQuery.value.trim().toLowerCase()
  return COMMERCIAL_MACHINES.filter((item) => {
    if (catalogFilter.value !== 'ALL' && item.brand !== catalogFilter.value) return false
    if (!q) return true
    return (
      item.brand.toLowerCase().includes(q) ||
      item.series.toLowerCase().includes(q) ||
      item.model.toLowerCase().includes(q) ||
      `${item.clamp_ton}t`.includes(q) ||
      String(item.clamp_ton).includes(q)
    )
  })
})

function openCatalogModal(kind: 'polymers' | 'machines') {
  catalogKind.value = kind
  catalogQuery.value = ''
  catalogFilter.value = 'ALL'
}

async function importCommercialPolymer(spec: CommercialPolymerSpec, useNow: boolean) {
  const asset = toPolymerAsset(spec)
  await savePolymer(asset)
  showToast(t('toastCatalogImported'))
  if (useNow) {
    catalogKind.value = null
    loadIntoWorkbench('polymers', asset.id)
  }
}

async function importCommercialMachine(spec: CommercialMachineSpec, useNow: boolean) {
  const asset = toMachineAsset(spec)
  await saveMachine(asset)
  showToast(t('toastCatalogImported'))
  if (useNow) {
    catalogKind.value = null
    loadIntoWorkbench('machines', asset.id)
  }
}

// Editor state
const editingKind = ref<VaultTab | null>(null)
const draftMachine = ref<MachineAsset | null>(null)
const draftMold = ref<MoldAsset | null>(null)
const draftPolymer = ref<PolymerAsset | null>(null)

function openNew(kind: VaultTab) {
  editingKind.value = kind
  showAdvanced.value = false
  const id = `${kind.slice(0, 4)}-${Date.now()}`
  if (kind === 'machines') {
    draftMachine.value = {
      id,
      machine_serial_no: 'IMM-NEW-01',
      machine_trademark: '',
      machine_type: '',
      machine_clamp_force_ton: 160,
      power_method: 'hydraulic',
      injector_screw_diameter_mm: 40,
      injector_max_injection_stroke_mm: 180,
      injector_max_holding_pressure: 140,
      machine_barrel_temperature_stage: 5,
      machine_max_injection_stage: 5,
      machine_max_holding_stage: 3,
      machine_max_metering_stage: 2,
      machine_max_opening_and_clamping_stage: 4,
      machine_max_ejector_stage: 4,
      screw_rotation_unit: 'rpm',
      updatedAt: Date.now(),
    }
  } else if (kind === 'molds') {
    draftMold.value = {
      id,
      mold_no: 'MOLD-NEW-01',
      product_name: '',
      product_no: '',
      product_ave_thickness: 2.0,
      single_cavity_part_weight_g: 25,
      cavity_num: 2,
      runner_weight: 6,
      runner_length: 65,
      target_shot_weight_g: 56,
      product_max_length: 180,
      runner_type: 'cold',
      gate_type: 'side',
      gate_shape: 'rectangle',
      gate_num: 2,
      gate_length: 2.0,
      gate_width: 2.4,
      gate_thickness: 1.2,
      gate_area: 0.0288,
      part_features: [],
      updatedAt: Date.now(),
    }
  } else {
    draftPolymer.value = {
      id,
      polymer_abbreviation: 'ABS',
      polymer_trademark: '',
      crystallinity: 'amorphous',
      thermal_sensitivity: 'low',
      melt_density: 0.94,
      solid_density: 1.05,
      recommend_melt_temperature: 225,
      recommend_mold_temperature: 60,
      recommend_shear_linear_speed: 350,
      recommend_back_pressure: 6,
      max_sheer_rate: 40000,
      updatedAt: Date.now(),
    }
  }
}

function openEditMachine(m: MachineAsset) {
  editingKind.value = 'machines'
  showAdvanced.value = false
  draftMachine.value = { ...m }
}

const PART_FEATURE_OPTIONS: { id: PartFeature; label: string }[] = [
  { id: 'thin_wall', label: 'Thin Wall' },
  { id: 'thick_wall', label: 'Thick Wall' },
  { id: 'abrupt_wall_change', label: 'Wall Step' },
  { id: 'deep_rib_boss', label: 'Deep Rib / Boss' },
  { id: 'metal_insert', label: 'Metal Insert' },
  { id: 'undercut', label: 'Undercut' },
  { id: 'long_flow', label: 'Long Flow' },
  { id: 'flat_panel', label: 'Flat Panel' },
]

function togglePartFeature(feat: PartFeature) {
  if (!draftMold.value) return
  const cur = draftMold.value.part_features || []
  if (cur.includes(feat)) {
    draftMold.value.part_features = cur.filter((x) => x !== feat)
  } else {
    draftMold.value.part_features = [...cur, feat]
  }
}

function openEditMold(mo: MoldAsset) {
  editingKind.value = 'molds'
  showAdvanced.value = false
  draftMold.value = {
    gate_shape: mo.gate_shape || (mo.gate_radius ? 'circle' : 'rectangle'),
    ...mo,
    part_features: mo.part_features ? [...mo.part_features] : [],
    valve_gate_fractions: mo.valve_gate_fractions ? [...mo.valve_gate_fractions] : undefined,
  }
}

function syncGateAreaFromShape() {
  if (!draftMold.value) return
  const area = computeDerivedGateAreaCm2(draftMold.value)
  if (area !== undefined) {
    draftMold.value.gate_area = area
  }
}

const valveFractionsText = computed({
  get: () =>
    draftMold.value?.valve_gate_fractions?.length
      ? draftMold.value.valve_gate_fractions.join(', ')
      : '',
  set: (raw: string) => {
    if (!draftMold.value) return
    const nums = raw
      .split(/[,;\s]+/)
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isFinite(n) && n >= 0 && n <= 0.85)
    draftMold.value.valve_gate_fractions = nums.length ? nums : undefined
  },
})

function openEditPolymer(p: PolymerAsset) {
  editingKind.value = 'polymers'
  showAdvanced.value = false
  draftPolymer.value = { ...p }
}

function duplicateAsset(kind: VaultTab, item: MachineAsset | MoldAsset | PolymerAsset) {
  const newId = `${kind.slice(0, 4)}-${Date.now()}`
  if (kind === 'machines') {
    const src = item as MachineAsset
    openEditMachine({ ...src, id: newId, isPreset: false, machine_serial_no: `${src.machine_serial_no}-COPY` })
  } else if (kind === 'molds') {
    const src = item as MoldAsset
    openEditMold({ ...src, id: newId, isPreset: false, mold_no: `${src.mold_no}-COPY` })
  } else {
    const src = item as PolymerAsset
    openEditPolymer({
      ...src,
      id: newId,
      isPreset: false,
      polymer_trademark: `${src.polymer_trademark || src.polymer_abbreviation} Copy`,
    })
  }
}

function closeEditor() {
  editingKind.value = null
  draftMachine.value = null
  draftMold.value = null
  draftPolymer.value = null
}

async function submitEditor() {
  if (editingKind.value === 'machines' && draftMachine.value) {
    if (!draftMachine.value.injector_screw_diameter_mm || draftMachine.value.injector_screw_diameter_mm <= 0) return
    await saveMachine(draftMachine.value)
    showToast(t('toastMachineSaved'))
  } else if (editingKind.value === 'molds' && draftMold.value) {
    if (!draftMold.value.product_ave_thickness || draftMold.value.product_ave_thickness <= 0) return
    await saveMold(draftMold.value)
    showToast(t('toastMoldSaved'))
  } else if (editingKind.value === 'polymers' && draftPolymer.value) {
    if (!draftPolymer.value.polymer_abbreviation.trim()) return
    await savePolymer(draftPolymer.value)
    showToast(t('toastPolymerSaved'))
  }
  closeEditor()
}

const moldCalcShot = computed(() => {
  if (!draftMold.value) return undefined
  const single = Number(draftMold.value.single_cavity_part_weight_g || 0)
  const cav = Math.max(1, Number(draftMold.value.cavity_num || 1))
  const run = Number(draftMold.value.runner_weight || 0)
  if (single > 0) return Number((single * cav + run).toFixed(1))
  return undefined
})

function syncShotFromFormula() {
  if (draftMold.value && moldCalcShot.value) {
    draftMold.value.target_shot_weight_g = moldCalcShot.value
  }
}

async function handleExport() {
  const json = await exportWorkspaceJson()
  const blob = new Blob([json], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `aicraft-studio-backup-${new Date().toISOString().slice(0, 10)}.json`
  a.click()
  URL.revokeObjectURL(url)
  showToast(t('toastExported'))
}

async function handleImportChange(ev: Event) {
  const input = ev.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  try {
    const text = await file.text()
    const stats = await importWorkspaceJson(text)
    await refreshVault()
    showToast(`${t('toastImported')} (${stats.machines}/${stats.molds}/${stats.polymers})`)
  } catch (err) {
    showToast(err instanceof Error ? err.message : 'Import failed')
  } finally {
    input.value = ''
  }
}

async function handleResetPresets() {
  await resetAllPresets()
  showToast(t('toastPresetsRestored'))
}

function loadIntoWorkbench(kind: VaultTab, id: string) {
  if (kind === 'machines') selectAssets({ machineId: id })
  if (kind === 'molds') selectAssets({ moldId: id })
  if (kind === 'polymers') selectAssets({ polymerId: id })
  setActiveTab('workbench')
}
</script>

<template>
  <div class="h-full overflow-y-auto pb-20 md:pb-6">
    <div class="max-w-6xl mx-auto p-4 space-y-4">
      <!-- Header -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 class="font-display text-lg font-bold text-[var(--hmi-text)] m-0">{{ t('vaultTitle') }}</h1>
          <p class="text-xs text-[var(--hmi-text-muted)] mt-0.5 mb-0">{{ t('vaultSubtitle') }}</p>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <input ref="fileInput" type="file" accept=".json,application/json" class="hidden" @change="handleImportChange" />
          <button
            type="button"
            class="px-2.5 py-1.5 rounded-md border border-[var(--hmi-border-strong)] bg-[var(--hmi-surface)] hover:border-cyan-500/50 text-xs font-medium text-[var(--hmi-text)] inline-flex items-center gap-1.5 cursor-pointer"
            @click="fileInput?.click()"
          >
            <Upload class="w-3.5 h-3.5 text-cyan-500" />
            {{ t('importWorkspace') }}
          </button>
          <button
            type="button"
            class="px-2.5 py-1.5 rounded-md border border-[var(--hmi-border-strong)] bg-[var(--hmi-surface)] hover:border-cyan-500/50 text-xs font-medium text-[var(--hmi-text)] inline-flex items-center gap-1.5 cursor-pointer"
            @click="handleExport"
          >
            <Download class="w-3.5 h-3.5 text-cyan-500" />
            {{ t('exportWorkspace') }}
          </button>
          <button
            type="button"
            class="px-2.5 py-1.5 rounded-md border border-[var(--hmi-border)] bg-[var(--hmi-surface-2)] hover:text-[var(--hmi-text)] text-xs text-[var(--hmi-text-muted)] inline-flex items-center gap-1.5 cursor-pointer"
            @click="handleResetPresets"
          >
            <RotateCcw class="w-3.5 h-3.5" />
            {{ t('resetPresets') }}
          </button>
        </div>
      </div>

      <!-- Sub Tabs + Add New CTA -->
      <div class="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--hmi-border)] pb-3">
        <div class="flex items-center gap-1.5">
          <button
            v-for="tab in [
              { id: 'molds' as VaultTab, label: t('tabMolds'), count: studioState.molds.length },
              { id: 'machines' as VaultTab, label: t('tabMachines'), count: studioState.machines.length },
              { id: 'polymers' as VaultTab, label: t('tabPolymers'), count: studioState.polymers.length },
            ]"
            :key="tab.id"
            type="button"
            class="px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer inline-flex items-center gap-1.5"
            :class="
              activeSubTab === tab.id
                ? 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-300 border border-cyan-500/35'
                : 'bg-[var(--hmi-surface)] text-[var(--hmi-text-muted)] border border-[var(--hmi-border)] hover:text-[var(--hmi-text)]'
            "
            @click="activeSubTab = tab.id"
          >
            <span>{{ tab.label }}</span>
            <span class="font-mono-num text-[10.5px] opacity-75">({{ tab.count }})</span>
          </button>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <button
            type="button"
            class="px-3 py-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-600 dark:text-cyan-300 font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer"
            @click="openCatalogModal(activeSubTab === 'machines' ? 'machines' : 'polymers')"
          >
            <BookOpen class="w-3.5 h-3.5" />
            <span>{{ t('browseCatalogBtn') }}</span>
            <span class="font-mono-num text-[10.5px] opacity-80">
              ({{ activeSubTab === 'machines' ? COMMERCIAL_MACHINES.length : COMMERCIAL_POLYMERS.length }})
            </span>
          </button>

          <button
            type="button"
            class="px-3.5 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
            @click="openNew(activeSubTab)"
          >
            <Plus class="w-4 h-4" />
            {{ t('addNew') }}
          </button>
        </div>
      </div>

      <!-- MOLDS GRID -->
      <div v-if="activeSubTab === 'molds'" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        <div
          v-for="mo in studioState.molds"
          :key="mo.id"
          class="hmi-panel p-4 flex flex-col justify-between gap-3 transition-all"
          :class="studioState.activeMoldId === mo.id ? 'border-cyan-500/50 ring-1 ring-cyan-500/20' : ''"
        >
          <div>
            <div class="flex items-start justify-between gap-2">
              <div>
                <div class="flex items-center gap-1.5">
                  <span class="font-mono-num font-bold text-sm text-[var(--hmi-text)]">{{ mo.mold_no }}</span>
                  <span v-if="mo.isPreset" class="px-1.5 py-0.5 rounded bg-slate-500/15 text-[9.5px] font-mono-num text-[var(--hmi-text-soft)]">
                    {{ t('presetBadge') }}
                  </span>
                </div>
                <div class="text-xs text-[var(--hmi-text-muted)] mt-0.5">{{ mo.product_name || '—' }}</div>
              </div>
              <span class="px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 font-mono-num text-xs font-bold">
                {{ mo.product_ave_thickness }} mm
              </span>
            </div>

            <div class="grid grid-cols-2 gap-1.5 mt-3 text-[11px] font-mono-num">
              <div class="px-2 py-1 rounded bg-[var(--hmi-surface-2)]">
                <span class="text-[var(--hmi-text-soft)]">Shot:</span>
                <strong class="ml-1 text-[var(--hmi-text)]">{{ computeEffectiveShotWeight(mo) ?? '—' }} g</strong>
              </div>
              <div class="px-2 py-1 rounded bg-[var(--hmi-surface-2)]">
                <span class="text-[var(--hmi-text-soft)]">Flow:</span>
                <strong class="ml-1 text-[var(--hmi-text)]">{{ mo.product_max_length ?? '—' }} mm</strong>
              </div>
              <div class="px-2 py-1 rounded bg-[var(--hmi-surface-2)]">
                <span class="text-[var(--hmi-text-soft)]">Cavities:</span>
                <strong class="ml-1 text-[var(--hmi-text)]">{{ mo.cavity_num ?? 1 }}</strong>
              </div>
              <div class="px-2 py-1 rounded bg-[var(--hmi-surface-2)]">
                <span class="text-[var(--hmi-text-soft)]">Gate:</span>
                <strong class="ml-1 text-[var(--hmi-text)]">
                  {{ mo.gate_type ? `${mo.gate_type} · ` : '' }}{{ mo.gate_thickness ?? '—' }} mm
                </strong>
              </div>
            </div>
          </div>

          <div class="flex items-center justify-between pt-2.5 border-t border-[var(--hmi-border)]">
            <button
              type="button"
              class="text-xs font-semibold text-cyan-600 dark:text-cyan-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
              @click="loadIntoWorkbench('molds', mo.id)"
            >
              <Zap class="w-3.5 h-3.5" />
              {{ t('useInWorkbench') }}
            </button>
            <div class="flex items-center gap-1">
              <button type="button" class="p-1.5 rounded hover:bg-black/5 dark:hover:bg-white/10 text-[var(--hmi-text-muted)] cursor-pointer" :title="t('duplicate')" @click="duplicateAsset('molds', mo)">
                <Copy class="w-3.5 h-3.5" />
              </button>
              <button type="button" class="p-1.5 rounded hover:bg-black/5 dark:hover:bg-white/10 text-[var(--hmi-text-muted)] cursor-pointer" @click="openEditMold(mo)">
                <Edit3 class="w-3.5 h-3.5" />
              </button>
              <button type="button" class="p-1.5 rounded hover:bg-rose-500/10 text-[var(--hmi-text-soft)] hover:text-rose-400 cursor-pointer" @click="deleteMold(mo.id)">
                <Trash2 class="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- MACHINES GRID -->
      <div v-if="activeSubTab === 'machines'" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        <div
          v-for="m in studioState.machines"
          :key="m.id"
          class="hmi-panel p-4 flex flex-col justify-between gap-3"
          :class="studioState.activeMachineId === m.id ? 'border-cyan-500/50 ring-1 ring-cyan-500/20' : ''"
        >
          <div>
            <div class="flex items-start justify-between gap-2">
              <div>
                <div class="flex items-center gap-1.5">
                  <span class="font-mono-num font-bold text-sm text-[var(--hmi-text)]">{{ m.machine_serial_no }}</span>
                  <span v-if="m.isPreset" class="px-1.5 py-0.5 rounded bg-slate-500/15 text-[9.5px] font-mono-num text-[var(--hmi-text-soft)]">
                    {{ t('presetBadge') }}
                  </span>
                </div>
                <div class="text-xs text-[var(--hmi-text-muted)] mt-0.5">
                  {{ [m.machine_trademark, m.machine_type].filter(Boolean).join(' · ') || '—' }}
                </div>
              </div>
              <span class="px-2 py-0.5 rounded bg-blue-500/10 text-blue-500 dark:text-blue-400 font-mono-num text-xs font-bold">
                {{ m.machine_clamp_force_ton ?? '?' }} T
              </span>
            </div>

            <div class="grid grid-cols-2 gap-1.5 mt-3 text-[11px] font-mono-num">
              <div class="px-2 py-1 rounded bg-[var(--hmi-surface-2)]">
                <span class="text-[var(--hmi-text-soft)]">Screw Ø:</span>
                <strong class="ml-1 text-cyan-500">{{ m.injector_screw_diameter_mm }} mm</strong>
              </div>
              <div class="px-2 py-1 rounded bg-[var(--hmi-surface-2)]">
                <span class="text-[var(--hmi-text-soft)]">Stroke:</span>
                <strong class="ml-1 text-[var(--hmi-text)]">{{ m.injector_max_injection_stroke_mm ?? '—' }} mm</strong>
              </div>
              <div class="px-2 py-1 rounded bg-[var(--hmi-surface-2)]">
                <span class="text-[var(--hmi-text-soft)]">Drive:</span>
                <strong class="ml-1 text-[var(--hmi-text)] uppercase">{{ m.power_method || 'hydraulic' }}</strong>
              </div>
              <div class="px-2 py-1 rounded bg-[var(--hmi-surface-2)]">
                <span class="text-[var(--hmi-text-soft)]">Zones:</span>
                <strong class="ml-1 text-[var(--hmi-text)]">
                  {{ m.machine_barrel_temperature_stage ?? 5 }} · {{ m.machine_max_injection_stage ?? 5 }}/{{ m.machine_max_holding_stage ?? 3 }}段
                </strong>
              </div>
            </div>
          </div>

          <div class="flex items-center justify-between pt-2.5 border-t border-[var(--hmi-border)]">
            <button
              type="button"
              class="text-xs font-semibold text-cyan-600 dark:text-cyan-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
              @click="loadIntoWorkbench('machines', m.id)"
            >
              <Zap class="w-3.5 h-3.5" />
              {{ t('useInWorkbench') }}
            </button>
            <div class="flex items-center gap-1">
              <button type="button" class="p-1.5 rounded hover:bg-black/5 dark:hover:bg-white/10 text-[var(--hmi-text-muted)] cursor-pointer" @click="duplicateAsset('machines', m)">
                <Copy class="w-3.5 h-3.5" />
              </button>
              <button type="button" class="p-1.5 rounded hover:bg-black/5 dark:hover:bg-white/10 text-[var(--hmi-text-muted)] cursor-pointer" @click="openEditMachine(m)">
                <Edit3 class="w-3.5 h-3.5" />
              </button>
              <button type="button" class="p-1.5 rounded hover:bg-rose-500/10 text-[var(--hmi-text-soft)] hover:text-rose-400 cursor-pointer" @click="deleteMachine(m.id)">
                <Trash2 class="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- POLYMERS GRID -->
      <div v-if="activeSubTab === 'polymers'" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        <div
          v-for="p in studioState.polymers"
          :key="p.id"
          class="hmi-panel p-4 flex flex-col justify-between gap-3"
          :class="studioState.activePolymerId === p.id ? 'border-cyan-500/50 ring-1 ring-cyan-500/20' : ''"
        >
          <div>
            <div class="flex items-start justify-between gap-2">
              <div>
                <div class="flex items-center gap-1.5">
                  <span class="font-mono-num font-bold text-sm text-cyan-600 dark:text-cyan-400">{{ p.polymer_abbreviation }}</span>
                  <span v-if="p.isPreset" class="px-1.5 py-0.5 rounded bg-slate-500/15 text-[9.5px] font-mono-num text-[var(--hmi-text-soft)]">
                    {{ t('presetBadge') }}
                  </span>
                </div>
                <div class="text-xs text-[var(--hmi-text-muted)] mt-0.5">{{ p.polymer_trademark || 'Generic Grade' }}</div>
              </div>
              <span class="px-2 py-0.5 rounded bg-amber-500/10 text-amber-600 dark:text-amber-400 font-mono-num text-xs font-bold">
                {{ p.recommend_melt_temperature ?? '—' }} °C
              </span>
            </div>

            <div class="grid grid-cols-2 gap-1.5 mt-3 text-[11px] font-mono-num">
              <div class="px-2 py-1 rounded bg-[var(--hmi-surface-2)]">
                <span class="text-[var(--hmi-text-soft)]">Melt ρ:</span>
                <strong class="ml-1 text-[var(--hmi-text)]">{{ p.melt_density ?? '—' }} g/cm³</strong>
              </div>
              <div class="px-2 py-1 rounded bg-[var(--hmi-surface-2)]">
                <span class="text-[var(--hmi-text-soft)]">Mold:</span>
                <strong class="ml-1 text-[var(--hmi-text)]">{{ p.recommend_mold_temperature ?? '—' }} °C</strong>
              </div>
              <div class="px-2 py-1 rounded bg-[var(--hmi-surface-2)]">
                <span class="text-[var(--hmi-text-soft)]">Shrink:</span>
                <strong class="ml-1 text-[var(--hmi-text)]">{{ p.shrinkage_percent ?? '—' }}%</strong>
              </div>
              <div class="px-2 py-1 rounded bg-[var(--hmi-surface-2)]">
                <span class="text-[var(--hmi-text-soft)]">Dry:</span>
                <strong class="ml-1 text-[var(--hmi-text)]">
                  {{ p.drying_temp_c ? `${p.drying_temp_c}°C/${p.drying_time_h ?? 4}h` : '—' }}
                </strong>
              </div>
            </div>
          </div>

          <div class="flex items-center justify-between pt-2.5 border-t border-[var(--hmi-border)]">
            <button
              type="button"
              class="text-xs font-semibold text-cyan-600 dark:text-cyan-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
              @click="loadIntoWorkbench('polymers', p.id)"
            >
              <Zap class="w-3.5 h-3.5" />
              {{ t('useInWorkbench') }}
            </button>
            <div class="flex items-center gap-1">
              <button type="button" class="p-1.5 rounded hover:bg-black/5 dark:hover:bg-white/10 text-[var(--hmi-text-muted)] cursor-pointer" @click="duplicateAsset('polymers', p)">
                <Copy class="w-3.5 h-3.5" />
              </button>
              <button type="button" class="p-1.5 rounded hover:bg-black/5 dark:hover:bg-white/10 text-[var(--hmi-text-muted)] cursor-pointer" @click="openEditPolymer(p)">
                <Edit3 class="w-3.5 h-3.5" />
              </button>
              <button type="button" class="p-1.5 rounded hover:bg-rose-500/10 text-[var(--hmi-text-soft)] hover:text-rose-400 cursor-pointer" @click="deletePolymer(p.id)">
                <Trash2 class="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Asset Editor Modal -->
    <div
      v-if="editingKind"
      class="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
      @click.self="closeEditor"
    >
      <div class="hmi-panel w-full max-w-2xl max-h-[90vh] overflow-y-auto p-5 space-y-4 shadow-2xl">
        <h2 class="font-display text-base font-bold text-[var(--hmi-text)] m-0">
          {{
            editingKind === 'machines'
              ? t('editMachineTitle')
              : editingKind === 'molds'
                ? t('editMoldTitle')
                : t('editPolymerTitle')
          }}
        </h2>

        <!-- MOLD FORM -->
        <div v-if="editingKind === 'molds' && draftMold" class="space-y-3">
          <div class="text-[11px] font-semibold uppercase tracking-wider text-cyan-500">{{ t('coreFieldsTitle') }}</div>
          <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-muted)]">Mold No *</span>
              <input v-model="draftMold.mold_no" class="hmi-input font-mono-num mt-0.5" />
            </label>
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-muted)]">{{ t('fPartName') }}</span>
              <input v-model="draftMold.product_name" class="hmi-input mt-0.5" />
            </label>
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-muted)]">{{ t('fProductNo') }}</span>
              <input v-model="draftMold.product_no" class="hmi-input font-mono-num mt-0.5" />
            </label>

            <label class="block">
              <span class="text-[11px] text-cyan-500 font-medium">{{ t('wallThickness') }} *</span>
              <input v-model.number="draftMold.product_ave_thickness" type="number" step="0.1" class="hmi-input font-mono-num mt-0.5" />
            </label>
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-muted)]">{{ t('flowLength') }}</span>
              <input v-model.number="draftMold.product_max_length" type="number" step="5" class="hmi-input font-mono-num mt-0.5" />
            </label>
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-muted)]">{{ t('fCavities') }}</span>
              <input v-model.number="draftMold.cavity_num" type="number" min="1" class="hmi-input font-mono-num mt-0.5" @change="syncShotFromFormula" />
            </label>

            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-muted)]">{{ t('fSingleWeight') }}</span>
              <input v-model.number="draftMold.single_cavity_part_weight_g" type="number" step="0.5" class="hmi-input font-mono-num mt-0.5" @change="syncShotFromFormula" />
            </label>
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-muted)]">{{ t('fRunnerWeight') }}</span>
              <input v-model.number="draftMold.runner_weight" type="number" step="0.5" min="0" class="hmi-input font-mono-num mt-0.5" @change="syncShotFromFormula" />
            </label>
            <label class="block">
              <span class="text-[11px] text-cyan-500 font-medium">{{ t('totalShotWeight') }}</span>
              <input v-model.number="draftMold.target_shot_weight_g" type="number" step="0.5" class="hmi-input font-mono-num mt-0.5" />
            </label>

            <!-- Runner System & Length -->
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-muted)]">{{ t('fRunnerType') }}</span>
              <select v-model="draftMold.runner_type" class="hmi-input mt-0.5">
                <option value="cold">{{ t('optRunnerCold') }}</option>
                <option value="hot">{{ t('optRunnerHot') }}</option>
                <option value="hot_to_cold">{{ t('optRunnerHotCold') }}</option>
              </select>
            </label>
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-muted)]">{{ t('fRunnerLength') }}</span>
              <input v-model.number="draftMold.runner_length" type="number" step="1" min="0" class="hmi-input font-mono-num mt-0.5" placeholder="65" />
            </label>
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-muted)]">{{ t('fGateNum') }}</span>
              <input v-model.number="draftMold.gate_num" type="number" min="1" class="hmi-input font-mono-num mt-0.5" placeholder="1" />
            </label>

            <!-- Gate Type, Gate Shape & Conditional Dimensions + Auto Gate Area -->
            <label class="block">
              <span class="text-[11px] text-cyan-500 font-medium">{{ t('fGateType') }}</span>
              <select v-model="draftMold.gate_type" class="hmi-input mt-0.5">
                <option value="side">{{ t('gateSide') }}</option>
                <option value="pin">{{ t('gatePin') }}</option>
                <option value="submarine">{{ t('gateSubmarine') }}</option>
                <option value="direct">{{ t('gateDirect') }}</option>
                <option value="fan">{{ t('gateFan') }}</option>
                <option value="tab">{{ t('gateTab') }}</option>
                <option value="film">{{ t('gateFilm') }}</option>
                <option value="ring">{{ t('gateRing') }}</option>
                <option value="horn">{{ t('gateHorn') }}</option>
                <option value="valve">{{ t('gateValve') }}</option>
              </select>
            </label>
            <label class="block">
              <span class="text-[11px] text-cyan-500 font-medium">{{ t('fGateShape') }}</span>
              <select v-model="draftMold.gate_shape" class="hmi-input mt-0.5" @change="syncGateAreaFromShape">
                <option value="rectangle">{{ t('optShapeRect') }}</option>
                <option value="circle">{{ t('optShapeCircle') }}</option>
              </select>
            </label>
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-muted)]">{{ t('fGateThickness') }}</span>
              <input v-model.number="draftMold.gate_thickness" type="number" step="0.1" min="0.1" class="hmi-input font-mono-num mt-0.5" @input="syncGateAreaFromShape" />
            </label>

            <template v-if="draftMold.gate_shape !== 'circle'">
              <label class="block">
                <span class="text-[11px] text-[var(--hmi-text-muted)]">{{ t('fGateLength') }}</span>
                <input
                  v-model.number="draftMold.gate_length"
                  type="number"
                  step="0.1"
                  min="0.1"
                  class="hmi-input font-mono-num mt-0.5"
                  placeholder="2.0"
                  @input="syncGateAreaFromShape"
                />
              </label>
              <label class="block">
                <span class="text-[11px] text-[var(--hmi-text-muted)]">{{ t('fGateWidth') }}</span>
                <input
                  v-model.number="draftMold.gate_width"
                  type="number"
                  step="0.1"
                  min="0.1"
                  class="hmi-input font-mono-num mt-0.5"
                  placeholder="2.5"
                  @input="syncGateAreaFromShape"
                />
              </label>
            </template>
            <template v-else>
              <label class="block sm:col-span-2">
                <span class="text-[11px] text-[var(--hmi-text-muted)]">{{ t('fGateRadius') }}</span>
                <input
                  v-model.number="draftMold.gate_radius"
                  type="number"
                  step="0.05"
                  min="0.1"
                  class="hmi-input font-mono-num mt-0.5"
                  placeholder="0.6"
                  @input="syncGateAreaFromShape"
                />
              </label>
            </template>

            <label class="block">
              <div class="flex items-center justify-between">
                <span class="text-[11px] text-cyan-500 font-medium">{{ t('fGateArea') }}</span>
                <span class="text-[9.5px] text-[var(--hmi-text-soft)]">{{ t('fGateAreaAuto') }}</span>
              </div>
              <input
                v-model.number="draftMold.gate_area"
                type="number"
                step="0.001"
                min="0.0005"
                class="hmi-input font-mono-num mt-0.5"
                placeholder="0.050"
              />
            </label>
          </div>

          <button type="button" class="flex items-center gap-1 text-xs text-[var(--hmi-text-muted)] cursor-pointer pt-1" @click="showAdvanced = !showAdvanced">
            <component :is="showAdvanced ? ChevronDown : ChevronRight" class="w-3.5 h-3.5" />
            {{ t('advancedFieldsTitle') }}
          </button>
          <div v-if="showAdvanced" class="grid grid-cols-2 gap-3 pt-1">
            <div>
              <span class="text-[11px] text-[var(--hmi-text-soft)]">{{ t('fMinMaxWall') }}</span>
              <div class="grid grid-cols-2 gap-1.5 mt-0.5">
                <input v-model.number="draftMold.product_min_thickness" type="number" step="0.1" placeholder="Min" class="hmi-input font-mono-num" />
                <input v-model.number="draftMold.product_max_thickness" type="number" step="0.1" placeholder="Max" class="hmi-input font-mono-num" />
              </div>
            </div>
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-soft)]">{{ t('fProjectedArea') }}</span>
              <input v-model.number="draftMold.projected_area_cm2" type="number" step="5" class="hmi-input font-mono-num mt-0.5" />
            </label>
            <label class="block">
              <span class="text-[11px] text-cyan-500 font-medium">{{ t('fRunnerProjectedArea') }}</span>
              <input v-model.number="draftMold.runner_projected_area_cm2" type="number" min="0" step="1" placeholder="25" class="hmi-input font-mono-num mt-0.5" />
            </label>
            <label class="block">
              <span class="text-[11px] text-cyan-500 font-medium">{{ t('fPartGeometry') }}</span>
              <select v-model="draftMold.part_geometry" class="hmi-input mt-0.5">
                <option :value="undefined">{{ t('partGeometryPlate') }}</option>
                <option value="plate">{{ t('partGeometryPlate') }}</option>
                <option value="cylinder">{{ t('partGeometryCylinder') }}</option>
              </select>
            </label>
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-soft)]">{{ t('fHotRunnerNum') }}</span>
              <input v-model.number="draftMold.hot_runner_num" type="number" min="0" max="32" class="hmi-input font-mono-num mt-0.5" />
            </label>
            <label class="block">
              <span class="text-[11px] text-cyan-500 font-medium">{{ t('fHrZones') }}</span>
              <input v-model.number="draftMold.hot_runner_zones" type="number" min="0" max="16" class="hmi-input font-mono-num mt-0.5" />
            </label>
            <label class="block">
              <span class="text-[11px] text-cyan-500 font-medium">{{ t('fValveCount') }}</span>
              <input v-model.number="draftMold.valve_num" type="number" min="0" max="14" class="hmi-input font-mono-num mt-0.5" />
            </label>
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-soft)]">{{ t('fValveMode') }}</span>
              <select v-model="draftMold.valve_gate_mode" class="hmi-input mt-0.5">
                <option value="none">None (Open Tip)</option>
                <option value="sync">Synchronous (Sync)</option>
                <option value="cascade">Sequential Cascade</option>
              </select>
            </label>
            <label v-if="draftMold.valve_gate_mode === 'cascade'" class="block col-span-2">
              <span class="text-[11px] text-cyan-500 font-medium">{{ t('fValveFractions') }}</span>
              <input v-model="valveFractionsText" class="hmi-input font-mono-num mt-0.5" placeholder="0, 0.35, 0.65" />
            </label>
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-soft)]">{{ t('fCycleRequire') }}</span>
              <input v-model.number="draftMold.inject_cycle_require" type="number" step="0.5" class="hmi-input font-mono-num mt-0.5" />
            </label>
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-soft)]">{{ t('fEjectorStroke') }}</span>
              <input v-model.number="draftMold.mold_ejector_stroke_mm" type="number" step="1" class="hmi-input font-mono-num mt-0.5" />
            </label>
            <label class="block">
              <span class="text-[11px] text-cyan-500 font-medium">{{ t('fAppearanceGrade') }}</span>
              <select v-model="draftMold.appearance_grade" class="hmi-input mt-0.5">
                <option value="">Standard / Default</option>
                <option value="structural">Structural / Internal</option>
                <option value="semi_cosmetic">Semi-Cosmetic</option>
                <option value="cosmetic">Cosmetic Class-B</option>
                <option value="high_gloss">High Gloss Piano</option>
                <option value="optical_transparent">Optical Transparent</option>
                <option value="electroplating">Electroplating Grade</option>
                <option value="precision_dimensional">Precision Dimensional</option>
              </select>
            </label>
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-soft)]">{{ t('fFlowBalance') }}</span>
              <select v-model="draftMold.mold_flow_balance" class="hmi-input mt-0.5">
                <option value="good">Good (Balanced)</option>
                <option value="fair">Fair (Minor Imbalance)</option>
                <option value="poor">Poor (Unbalanced Family)</option>
              </select>
            </label>
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-soft)]">{{ t('fVenting') }}</span>
              <select v-model="draftMold.venting_condition" class="hmi-input mt-0.5">
                <option value="good">Good Venting</option>
                <option value="fair">Fair Venting</option>
                <option value="poor">Poor / Trapped Gas</option>
                <option value="unknown">Unknown</option>
              </select>
            </label>
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-soft)]">{{ t('fMoldStructure') }}</span>
              <select v-model="draftMold.mold_structure" class="hmi-input mt-0.5">
                <option value="two_plate">Two-Plate (Standard)</option>
                <option value="three_plate">Three-Plate (Pin Gate)</option>
                <option value="two_shot">Two-Shot (2K)</option>
                <option value="overmold">Overmolding</option>
                <option value="insert">Insert Molding</option>
                <option value="stack">Stack Mold</option>
              </select>
            </label>
            <div class="col-span-2">
              <span class="text-[11px] text-cyan-500 font-medium">{{ t('fPartFeatures') }}</span>
              <div class="flex flex-wrap gap-1.5 mt-1">
                <button
                  v-for="pf in PART_FEATURE_OPTIONS"
                  :key="pf.id"
                  type="button"
                  class="px-2 py-1 rounded border text-[11px] transition-colors cursor-pointer"
                  :class="
                    draftMold.part_features?.includes(pf.id)
                      ? 'bg-cyan-500/15 border-cyan-500/50 text-cyan-600 dark:text-cyan-300 font-semibold'
                      : 'bg-[var(--hmi-surface-2)] border-[var(--hmi-border)] text-[var(--hmi-text-soft)] hover:text-[var(--hmi-text)]'
                  "
                  @click="togglePartFeature(pf.id)"
                >
                  {{ pf.label }}
                </button>
              </div>
            </div>
            <div class="col-span-2">
              <span class="text-[11px] text-cyan-500 font-medium">{{ t('fPartDims') }}</span>
              <div class="grid grid-cols-3 gap-2 mt-0.5">
                <input v-model.number="draftMold.product_length_mm" type="number" step="1" placeholder="L (mm)" class="hmi-input font-mono-num" />
                <input v-model.number="draftMold.product_width_mm" type="number" step="1" placeholder="W (mm)" class="hmi-input font-mono-num" />
                <input v-model.number="draftMold.product_height_mm" type="number" step="1" placeholder="H (mm)" class="hmi-input font-mono-num" />
              </div>
            </div>
            <div class="col-span-2 flex flex-wrap items-center gap-4 pt-1 text-xs text-[var(--hmi-text-muted)]">
              <label class="inline-flex items-center gap-1.5 cursor-pointer">
                <input v-model="draftMold.has_slider" type="checkbox" class="accent-cyan-500" />
                <span>{{ t('fHasSlider') }}</span>
              </label>
              <label class="inline-flex items-center gap-1.5 cursor-pointer">
                <input v-model="draftMold.has_lifter" type="checkbox" class="accent-cyan-500" />
                <span>{{ t('fHasLifter') }}</span>
              </label>
              <label class="inline-flex items-center gap-1.5 cursor-pointer">
                <input v-model="draftMold.has_core_pull" type="checkbox" class="accent-cyan-500" />
                <span>{{ t('fHasCorePull') }}</span>
              </label>
            </div>
          </div>
        </div>

        <!-- MACHINE FORM -->
        <div v-if="editingKind === 'machines' && draftMachine" class="space-y-3">
          <div class="text-[11px] font-semibold uppercase tracking-wider text-cyan-500">{{ t('coreFieldsTitle') }}</div>
          <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-muted)]">Machine ID *</span>
              <input v-model="draftMachine.machine_serial_no" class="hmi-input font-mono-num mt-0.5" />
            </label>
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-muted)]">{{ t('fBrandModel') }}</span>
              <input v-model="draftMachine.machine_trademark" class="hmi-input mt-0.5" />
            </label>
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-muted)]">{{ t('fMachineModel') }}</span>
              <input v-model="draftMachine.machine_type" class="hmi-input font-mono-num mt-0.5" placeholder="MA1600III" />
            </label>

            <label class="block">
              <span class="text-[11px] text-cyan-500 font-medium">{{ t('screwDiameter') }} *</span>
              <input v-model.number="draftMachine.injector_screw_diameter_mm" type="number" step="1" class="hmi-input font-mono-num mt-0.5" />
            </label>
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-muted)]">{{ t('clampForce') }}</span>
              <input v-model.number="draftMachine.machine_clamp_force_ton" type="number" step="10" class="hmi-input font-mono-num mt-0.5" />
            </label>
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-muted)]">{{ t('fDriveType') }}</span>
              <select v-model="draftMachine.power_method" class="hmi-input mt-0.5">
                <option value="hydraulic">Hydraulic</option>
                <option value="electric">All-Electric</option>
                <option value="hybrid">Hybrid</option>
              </select>
            </label>

            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-muted)]">{{ t('fMaxStroke') }}</span>
              <input v-model.number="draftMachine.injector_max_injection_stroke_mm" type="number" step="5" class="hmi-input font-mono-num mt-0.5" />
            </label>
            <label class="block sm:col-span-2">
              <span class="text-[11px] text-cyan-500 font-medium">
                {{ t('fMaxHoldPres') }} ({{ studioState.pressureUnit }})
              </span>
              <input v-model.number="draftMachine.injector_max_holding_pressure" type="number" step="5" class="hmi-input font-mono-num mt-0.5" placeholder="140" />
            </label>

            <!-- All 6 Machine Configurable Stage Counts -->
            <label class="block">
              <span class="text-[11px] text-cyan-500 font-medium">{{ t('fInjStages') }}</span>
              <input v-model.number="draftMachine.machine_max_injection_stage" type="number" min="1" max="10" class="hmi-input font-mono-num mt-0.5" placeholder="5" />
            </label>
            <label class="block">
              <span class="text-[11px] text-cyan-500 font-medium">{{ t('fHoldStages') }}</span>
              <input v-model.number="draftMachine.machine_max_holding_stage" type="number" min="1" max="8" class="hmi-input font-mono-num mt-0.5" placeholder="3" />
            </label>
            <label class="block">
              <span class="text-[11px] text-cyan-500 font-medium">{{ t('fMeterStages') }}</span>
              <input v-model.number="draftMachine.machine_max_metering_stage" type="number" min="1" max="6" class="hmi-input font-mono-num mt-0.5" placeholder="2" />
            </label>
            <label class="block">
              <span class="text-[11px] text-cyan-500 font-medium">{{ t('fHeaterZones') }}</span>
              <input v-model.number="draftMachine.machine_barrel_temperature_stage" type="number" min="3" max="8" class="hmi-input font-mono-num mt-0.5" placeholder="5" />
            </label>
            <label class="block">
              <span class="text-[11px] text-cyan-500 font-medium">{{ t('fOpenClampStages') }}</span>
              <input v-model.number="draftMachine.machine_max_opening_and_clamping_stage" type="number" min="2" max="8" class="hmi-input font-mono-num mt-0.5" placeholder="4" />
            </label>
            <label class="block">
              <span class="text-[11px] text-cyan-500 font-medium">{{ t('fEjectorStages') }}</span>
              <input v-model.number="draftMachine.machine_max_ejector_stage" type="number" min="2" max="6" class="hmi-input font-mono-num mt-0.5" placeholder="4" />
            </label>
          </div>

          <button type="button" class="flex items-center gap-1 text-xs text-[var(--hmi-text-muted)] cursor-pointer pt-1" @click="showAdvanced = !showAdvanced">
            <component :is="showAdvanced ? ChevronDown : ChevronRight" class="w-3.5 h-3.5" />
            {{ t('advancedFieldsTitle') }}
          </button>
          <div v-if="showAdvanced" class="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-1">
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-soft)]">{{ t('fMaxInjPres') }} ({{ studioState.pressureUnit }})</span>
              <input v-model.number="draftMachine.injector_max_injection_pressure" type="number" class="hmi-input font-mono-num mt-0.5" />
            </label>
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-soft)]">{{ t('fMaxSetInjPres') }}</span>
              <input v-model.number="draftMachine.injector_max_set_injection_pressure" type="number" class="hmi-input font-mono-num mt-0.5" />
            </label>
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-soft)]">{{ t('fMaxShotVol') }}</span>
              <input v-model.number="draftMachine.injector_max_shot_volume_cm3" type="number" class="hmi-input font-mono-num mt-0.5" />
            </label>
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-soft)]">{{ t('fMaxInjVel') }}</span>
              <input v-model.number="draftMachine.injector_max_injection_velocity" type="number" class="hmi-input font-mono-num mt-0.5" />
            </label>
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-soft)]">{{ t('fMaxHoldVel') }}</span>
              <input v-model.number="draftMachine.injector_max_holding_velocity" type="number" class="hmi-input font-mono-num mt-0.5" />
            </label>
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-soft)]">{{ t('fMaxScrewRpm') }}</span>
              <input v-model.number="draftMachine.injector_max_screw_rotation_speed" type="number" class="hmi-input font-mono-num mt-0.5" />
            </label>
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-soft)]">{{ t('fScrewUnit') }}</span>
              <select v-model="draftMachine.screw_rotation_unit" class="hmi-input font-mono-num mt-0.5">
                <option value="rpm">rpm</option>
                <option value="%">%</option>
              </select>
            </label>
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-soft)]">{{ t('fMaxMeterPres') }}</span>
              <input v-model.number="draftMachine.injector_max_set_metering_pressure" type="number" class="hmi-input font-mono-num mt-0.5" />
            </label>
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-soft)]">{{ t('fMaxDecompPres') }}</span>
              <input v-model.number="draftMachine.injector_max_set_decompression_pressure" type="number" class="hmi-input font-mono-num mt-0.5" />
            </label>
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-soft)]">{{ t('fSuckbackMm') }}</span>
              <input v-model.number="draftMachine.after_metering_suckback_mm" type="number" step="0.5" class="hmi-input font-mono-num mt-0.5" placeholder="7.0" />
            </label>
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-soft)]">{{ t('fResponseTime') }}</span>
              <input v-model.number="draftMachine.response_time" type="number" step="5" class="hmi-input font-mono-num mt-0.5" placeholder="40" />
            </label>
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-soft)]">{{ t('fDoseEfficiency') }}</span>
              <input v-model.number="draftMachine.dose_efficiency" type="number" step="0.01" min="0.5" max="1.0" class="hmi-input font-mono-num mt-0.5" placeholder="0.92" />
            </label>
            <label class="block">
              <span class="text-[11px] text-cyan-500 font-medium">{{ t('fOpenStrokeMax') }}</span>
              <input v-model.number="draftMachine.max_opening_stroke_mm" type="number" step="10" class="hmi-input font-mono-num mt-0.5" />
            </label>
            <label class="block">
              <span class="text-[11px] text-cyan-500 font-medium">{{ t('fEjectStrokeMax') }}</span>
              <input v-model.number="draftMachine.max_ejection_stroke_mm" type="number" step="5" class="hmi-input font-mono-num mt-0.5" />
            </label>
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-soft)]">{{ t('fPlastRateMax') }}</span>
              <input v-model.number="draftMachine.max_plasticizing_g_s" type="number" step="0.5" class="hmi-input font-mono-num mt-0.5" />
            </label>
            <div class="col-span-2 sm:col-span-3 grid grid-cols-1 sm:grid-cols-3 gap-2">
              <div>
                <span class="text-[11px] text-[var(--hmi-text-soft)]">{{ t('fCloseOpenSpeedMax') }}</span>
                <div class="grid grid-cols-2 gap-1.5 mt-0.5">
                  <input v-model.number="draftMachine.max_closing_speed_mm_s" type="number" placeholder="Close" class="hmi-input font-mono-num" />
                  <input v-model.number="draftMachine.max_opening_speed_mm_s" type="number" placeholder="Open" class="hmi-input font-mono-num" />
                </div>
              </div>
              <div>
                <span class="text-[11px] text-[var(--hmi-text-soft)]">{{ t('fCloseOpenPresMax') }}</span>
                <div class="grid grid-cols-2 gap-1.5 mt-0.5">
                  <input v-model.number="draftMachine.max_closing_pressure_mpa" type="number" step="0.5" placeholder="Close" class="hmi-input font-mono-num" />
                  <input v-model.number="draftMachine.max_opening_pressure_mpa" type="number" step="0.5" placeholder="Open" class="hmi-input font-mono-num" />
                </div>
              </div>
              <div>
                <span class="text-[11px] text-[var(--hmi-text-soft)]">{{ t('fEjectSpeedForceMax') }}</span>
                <div class="grid grid-cols-2 gap-1.5 mt-0.5">
                  <input v-model.number="draftMachine.max_ejection_speed_mm_s" type="number" placeholder="mm/s" class="hmi-input font-mono-num" />
                  <input v-model.number="draftMachine.max_ejection_force_kn" type="number" placeholder="kN" class="hmi-input font-mono-num" />
                </div>
              </div>
            </div>
            <div class="col-span-2 sm:col-span-3">
              <span class="text-[11px] text-[var(--hmi-text-soft)]">{{ t('fHydCylinderSpecs') }}</span>
              <div class="grid grid-cols-4 gap-1.5 mt-0.5">
                <input v-model.number="draftMachine.intensification_ratio" type="number" step="0.1" placeholder="Ratio" class="hmi-input font-mono-num" />
                <input v-model.number="draftMachine.cylinder_numer" type="number" min="1" placeholder="Count" class="hmi-input font-mono-num" />
                <input v-model.number="draftMachine.cylinder_diameter" type="number" step="1" placeholder="Bore mm" class="hmi-input font-mono-num" />
                <input v-model.number="draftMachine.piston_rod_diameter" type="number" step="1" placeholder="Rod mm" class="hmi-input font-mono-num" />
              </div>
            </div>
            <label class="col-span-2 sm:col-span-3 inline-flex items-center gap-1.5 text-xs text-[var(--hmi-text-muted)] cursor-pointer">
              <input v-model="draftMachine.use_small_size" type="checkbox" class="accent-cyan-500" />
              <span>{{ t('fUseSmallSize') }}</span>
            </label>
          </div>
        </div>

        <!-- POLYMER FORM -->
        <div v-if="editingKind === 'polymers' && draftPolymer" class="space-y-3">
          <div class="text-[11px] font-semibold uppercase tracking-wider text-cyan-500">{{ t('coreFieldsTitle') }}</div>
          <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <label class="block">
              <span class="text-[11px] text-cyan-500 font-medium">{{ t('fPolyAbbr') }}</span>
              <input v-model="draftPolymer.polymer_abbreviation" class="hmi-input font-mono-num mt-0.5" />
            </label>
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-muted)]">{{ t('fPolyGrade') }}</span>
              <input v-model="draftPolymer.polymer_trademark" class="hmi-input mt-0.5" />
            </label>
            <label class="block">
              <span class="text-[11px] text-cyan-500 font-medium">{{ t('fCrystallinity') }}</span>
              <select v-model="draftPolymer.crystallinity" class="hmi-input mt-0.5">
                <option value="semi_crystalline">{{ t('crystSemi') }}</option>
                <option value="crystalline">{{ t('crystFull') }}</option>
                <option value="amorphous">{{ t('crystAmorphous') }}</option>
                <option value="liquid_crystal">{{ t('crystLcp') }}</option>
                <option value="elastomer">{{ t('crystElastomer') }}</option>
              </select>
            </label>

            <label class="block">
              <span class="text-[11px] text-cyan-500 font-medium">{{ t('fRecShearSpeed') }}</span>
              <input v-model.number="draftPolymer.recommend_shear_linear_speed" type="number" step="10" class="hmi-input font-mono-num mt-0.5" placeholder="350" />
            </label>
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-muted)]">{{ t('fMeltDensity') }}</span>
              <input v-model.number="draftPolymer.melt_density" type="number" step="0.01" class="hmi-input font-mono-num mt-0.5" />
            </label>
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-muted)]">{{ t('fSolidDensity') }}</span>
              <input v-model.number="draftPolymer.solid_density" type="number" step="0.01" class="hmi-input font-mono-num mt-0.5" />
            </label>

            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-muted)]">{{ t('fRecMeltTemp') }}</span>
              <input v-model.number="draftPolymer.recommend_melt_temperature" type="number" class="hmi-input font-mono-num mt-0.5" />
            </label>
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-muted)]">{{ t('fRecMoldTemp') }}</span>
              <input v-model.number="draftPolymer.recommend_mold_temperature" type="number" class="hmi-input font-mono-num mt-0.5" />
            </label>
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-muted)]">{{ t('fRecBackPres') }}</span>
              <input v-model.number="draftPolymer.recommend_back_pressure" type="number" step="0.5" class="hmi-input font-mono-num mt-0.5" />
            </label>
          </div>

          <button type="button" class="flex items-center gap-1 text-xs text-[var(--hmi-text-muted)] cursor-pointer pt-1" @click="showAdvanced = !showAdvanced">
            <component :is="showAdvanced ? ChevronDown : ChevronRight" class="w-3.5 h-3.5" />
            {{ t('advancedFieldsTitle') }}
          </button>
          <div v-if="showAdvanced" class="grid grid-cols-2 gap-3 pt-1">
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-soft)]">{{ t('fThermalSensitivity') }}</span>
              <select v-model="draftPolymer.thermal_sensitivity" class="hmi-input mt-0.5">
                <option value="low">{{ t('sensLow') }}</option>
                <option value="medium">{{ t('sensMed') }}</option>
                <option value="high">{{ t('sensHigh') }}</option>
              </select>
            </label>
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-soft)]">{{ t('fMaxShearRate') }}</span>
              <input v-model.number="draftPolymer.max_sheer_rate" type="number" step="1000" class="hmi-input font-mono-num mt-0.5" placeholder="40000" />
            </label>
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-soft)]">{{ t('fMaxShearStress') }}</span>
              <input v-model.number="draftPolymer.max_sheer_stress" type="number" step="0.05" class="hmi-input font-mono-num mt-0.5" placeholder="0.30" />
            </label>
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-soft)]">{{ t('fRecInjRate') }}</span>
              <input v-model.number="draftPolymer.recommend_injection_rate" type="number" step="5" class="hmi-input font-mono-num mt-0.5" />
            </label>

            <div>
              <span class="text-[11px] text-[var(--hmi-text-soft)]">{{ t('fMeltTempRange') }}</span>
              <div class="grid grid-cols-2 gap-1.5 mt-0.5">
                <input v-model.number="draftPolymer.min_melt_temperature" type="number" placeholder="Min" class="hmi-input font-mono-num" />
                <input v-model.number="draftPolymer.max_melt_temperature" type="number" placeholder="Max" class="hmi-input font-mono-num" />
              </div>
            </div>
            <div>
              <span class="text-[11px] text-[var(--hmi-text-soft)]">{{ t('fMoldTempRange') }}</span>
              <div class="grid grid-cols-2 gap-1.5 mt-0.5">
                <input v-model.number="draftPolymer.min_mold_temperature" type="number" placeholder="Min" class="hmi-input font-mono-num" />
                <input v-model.number="draftPolymer.max_mold_temperature" type="number" placeholder="Max" class="hmi-input font-mono-num" />
              </div>
            </div>

            <div>
              <span class="text-[11px] text-[var(--hmi-text-soft)]">{{ t('fShrinkageHV') }}</span>
              <div class="grid grid-cols-2 gap-1.5 mt-0.5">
                <input v-model.number="draftPolymer.shrinkage_percent" type="number" step="0.05" placeholder="Horiz %" class="hmi-input font-mono-num" />
                <input v-model.number="draftPolymer.average_vertical_shrinkage" type="number" step="0.05" placeholder="Vert %" class="hmi-input font-mono-num" />
              </div>
            </div>
            <div>
              <span class="text-[11px] text-[var(--hmi-text-soft)]">{{ t('fEjectTempAlpha') }}</span>
              <div class="grid grid-cols-2 gap-1.5 mt-0.5">
                <input v-model.number="draftPolymer.ejection_temperature" type="number" placeholder="°C" class="hmi-input font-mono-num" />
                <input v-model.number="draftPolymer.thermal_diffusivity" type="number" step="0.005" placeholder="α" class="hmi-input font-mono-num" />
              </div>
            </div>

            <div>
              <span class="text-[11px] text-[var(--hmi-text-soft)]">{{ t('fDegradResidence') }}</span>
              <div class="grid grid-cols-2 gap-1.5 mt-0.5">
                <input v-model.number="draftPolymer.degradation_temperature" type="number" placeholder="°C" class="hmi-input font-mono-num" />
                <input v-model.number="draftPolymer.barrel_residence_time" type="number" step="0.5" placeholder="min" class="hmi-input font-mono-num" />
              </div>
            </div>
            <div>
              <span class="text-[11px] text-[var(--hmi-text-soft)]">{{ t('fDryingSpec') }}</span>
              <div class="grid grid-cols-2 gap-1.5 mt-0.5">
                <input v-model.number="draftPolymer.drying_temp_c" type="number" placeholder="°C" class="hmi-input font-mono-num" />
                <input v-model.number="draftPolymer.drying_time_h" type="number" step="0.5" placeholder="h" class="hmi-input font-mono-num" />
              </div>
            </div>

            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-soft)]">{{ t('fFillerType') }}</span>
              <select v-model="draftPolymer.filler" class="hmi-input mt-0.5">
                <option value="">{{ getFillerLabel('none', locale) }}</option>
                <option
                  v-for="fl in STANDARD_FILLERS.filter((f) => f.code !== 'none')"
                  :key="fl.code"
                  :value="fl.code"
                >
                  {{ fl.labels[locale] || fl.labels.en }}
                </option>
              </select>
            </label>
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-soft)]">{{ t('fFillerPct') }}</span>
              <input v-model.number="draftPolymer.filler_percentage" type="number" min="0" max="75" step="5" class="hmi-input font-mono-num mt-0.5" />
            </label>
            <label class="block">
              <span class="text-[11px] text-cyan-500 font-medium">{{ t('fUl94') }}</span>
              <select v-model="draftPolymer.flame_retardant_ul94" class="hmi-input mt-0.5">
                <option value="none">None / Standard</option>
                <option value="HB">UL94 HB</option>
                <option value="V-2">UL94 V-2</option>
                <option value="V-1">UL94 V-1</option>
                <option value="V-0">UL94 V-0 (Low Shear)</option>
                <option value="5VA">UL94 5VA</option>
                <option value="5VB">UL94 5VB</option>
              </select>
            </label>
            <label class="block">
              <span class="text-[11px] text-cyan-500 font-medium">{{ t('fRegrindPct') }}</span>
              <input v-model.number="draftPolymer.regrind_percent" type="number" min="0" max="100" step="5" class="hmi-input font-mono-num mt-0.5" />
            </label>
            <label class="block col-span-2">
              <span class="text-[11px] text-[var(--hmi-text-soft)]">{{ t('fMasterbatchPct') }}</span>
              <input v-model.number="draftPolymer.masterbatch_percent" type="number" min="0" max="20" step="0.5" class="hmi-input font-mono-num mt-0.5" />
            </label>
          </div>
        </div>

        <!-- Modal Footer -->
        <div class="flex items-center justify-end gap-2 pt-3 border-t border-[var(--hmi-border)]">
          <button
            type="button"
            class="px-3.5 py-1.5 rounded-md border border-[var(--hmi-border-strong)] text-xs text-[var(--hmi-text-muted)] hover:text-[var(--hmi-text)] cursor-pointer"
            @click="closeEditor"
          >
            {{ t('cancel') }}
          </button>
          <button
            type="button"
            class="px-4 py-1.5 rounded-md bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs cursor-pointer"
            @click="submitEditor"
          >
            {{ t('save') }}
          </button>
        </div>
      </div>
    </div>

    <!-- Commercial Library Browser Modal (P0-2) -->
    <div
      v-if="catalogKind"
      class="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4"
      @click.self="catalogKind = null"
    >
      <div class="hmi-panel w-full max-w-4xl max-h-[88vh] flex flex-col shadow-2xl overflow-hidden">
        <!-- Modal Header -->
        <div class="p-4 border-b border-[var(--hmi-border)] flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <BookOpen class="w-4 h-4 text-cyan-500" />
            <h2 class="font-display text-base font-bold text-[var(--hmi-text)] m-0">
              {{ catalogKind === 'machines' ? t('catalogMachinesTitle') : t('catalogPolymersTitle') }}
            </h2>
          </div>

          <div class="flex items-center gap-2">
            <div class="inline-flex p-0.5 rounded-lg bg-[var(--hmi-surface-2)] border border-[var(--hmi-border)] text-xs">
              <button
                type="button"
                class="px-2.5 py-1 rounded-md cursor-pointer font-medium"
                :class="catalogKind === 'polymers' ? 'bg-cyan-500/20 text-cyan-600 dark:text-cyan-300' : 'text-[var(--hmi-text-muted)]'"
                @click="openCatalogModal('polymers')"
              >
                {{ t('tabPolymers') }} ({{ COMMERCIAL_POLYMERS.length }})
              </button>
              <button
                type="button"
                class="px-2.5 py-1 rounded-md cursor-pointer font-medium"
                :class="catalogKind === 'machines' ? 'bg-cyan-500/20 text-cyan-600 dark:text-cyan-300' : 'text-[var(--hmi-text-muted)]'"
                @click="openCatalogModal('machines')"
              >
                {{ t('tabMachines') }} ({{ COMMERCIAL_MACHINES.length }})
              </button>
            </div>
            <button
              type="button"
              class="p-1.5 rounded-md hover:bg-black/10 dark:hover:bg-white/10 text-[var(--hmi-text-muted)] cursor-pointer"
              @click="catalogKind = null"
            >
              <X class="w-4 h-4" />
            </button>
          </div>
        </div>

        <!-- Search + Filter Bar -->
        <div class="p-3 border-b border-[var(--hmi-border)] bg-[var(--hmi-surface-2)] space-y-2">
          <div class="relative">
            <Search class="w-4 h-4 text-[var(--hmi-text-soft)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              v-model="catalogQuery"
              type="text"
              :placeholder="t('catalogSearchPlaceholder')"
              class="hmi-input pl-9 w-full"
            />
          </div>
          <div class="flex flex-wrap items-center gap-1.5 text-[11px]">
            <button
              type="button"
              class="px-2 py-0.5 rounded border cursor-pointer"
              :class="
                catalogFilter === 'ALL'
                  ? 'bg-cyan-500 text-slate-950 border-cyan-400 font-bold'
                  : 'bg-[var(--hmi-surface)] border-[var(--hmi-border)] text-[var(--hmi-text-muted)]'
              "
              @click="catalogFilter = 'ALL'"
            >
              {{ t('catalogAllFilter') }}
            </button>
            <button
              v-for="tag in catalogKind === 'machines' ? COMMERCIAL_MACHINE_BRANDS : COMMERCIAL_POLYMER_FAMILIES"
              :key="tag"
              type="button"
              class="px-2 py-0.5 rounded border cursor-pointer"
              :class="
                catalogFilter === tag
                  ? 'bg-cyan-500 text-slate-950 border-cyan-400 font-bold'
                  : 'bg-[var(--hmi-surface)] border-[var(--hmi-border)] text-[var(--hmi-text-muted)] hover:text-[var(--hmi-text)]'
              "
              @click="catalogFilter = tag"
            >
              {{ tag }}
            </button>
          </div>
        </div>

        <!-- Results List -->
        <div class="p-3 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-2.5">
          <!-- Polymer Cards -->
          <template v-if="catalogKind === 'polymers'">
            <div
              v-for="sp in filteredCatalogPolymers"
              :key="sp.id"
              class="hmi-panel-inset p-3 flex flex-col justify-between gap-2"
            >
              <div>
                <div class="flex items-start justify-between gap-2">
                  <div>
                    <span class="font-mono-num font-bold text-xs text-cyan-600 dark:text-cyan-400">{{ sp.abbreviation }}</span>
                    <span class="ml-1.5 font-semibold text-xs text-[var(--hmi-text)]">{{ sp.supplier }} {{ sp.grade }}</span>
                  </div>
                  <span class="font-mono-num text-[11px] px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-600 dark:text-amber-300">
                    {{ sp.recommend_melt_temperature }}°C
                  </span>
                </div>
                <div class="text-[11px] text-[var(--hmi-text-muted)] mt-0.5">
                  {{ sp.application }}
                  <span v-if="sp.filler_percentage" class="ml-1 text-cyan-500 font-mono-num">
                    · {{ getFillerLabel(sp.filler, locale) }} {{ sp.filler_percentage }}%
                  </span>
                </div>
                <div class="flex flex-wrap gap-2 mt-1.5 text-[10.5px] font-mono-num text-[var(--hmi-text-soft)]">
                  <span>ρ={{ sp.melt_density }}</span>
                  <span>Mold {{ sp.recommend_mold_temperature }}°C</span>
                  <span>α={{ sp.thermal_diffusivity }}</span>
                  <span>Shrink {{ sp.shrinkage_percent }}%</span>
                  <span>Dry {{ sp.drying_temp_c }}°C/{{ sp.drying_time_h }}h</span>
                </div>
              </div>
              <div class="flex items-center justify-end gap-1.5 pt-1.5 border-t border-[var(--hmi-border)]">
                <button
                  type="button"
                  class="px-2 py-1 rounded border border-[var(--hmi-border-strong)] text-[11px] text-[var(--hmi-text-muted)] hover:text-[var(--hmi-text)] cursor-pointer"
                  @click="importCommercialPolymer(sp, false)"
                >
                  + {{ t('catalogAddVault') }}
                </button>
                <button
                  type="button"
                  class="px-2.5 py-1 rounded bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-[11px] cursor-pointer"
                  @click="importCommercialPolymer(sp, true)"
                >
                  {{ t('catalogImportUse') }}
                </button>
              </div>
            </div>
          </template>

          <!-- Machine Cards -->
          <template v-else>
            <div
              v-for="mc in filteredCatalogMachines"
              :key="mc.id"
              class="hmi-panel-inset p-3 flex flex-col justify-between gap-2"
            >
              <div>
                <div class="flex items-start justify-between gap-2">
                  <div>
                    <span class="font-semibold text-xs text-[var(--hmi-text)]">{{ mc.brand }} {{ mc.model }}</span>
                    <span class="ml-1.5 text-[10.5px] uppercase px-1.5 py-0.5 rounded bg-slate-500/15 font-mono-num text-[var(--hmi-text-soft)]">
                      {{ mc.power_method }}
                    </span>
                  </div>
                  <span class="font-mono-num text-xs font-bold px-2 py-0.5 rounded bg-blue-500/15 text-blue-500 dark:text-blue-300">
                    {{ mc.clamp_ton }} T
                  </span>
                </div>
                <div class="flex flex-wrap gap-2 mt-1.5 text-[10.5px] font-mono-num text-[var(--hmi-text-soft)]">
                  <span class="text-cyan-500 font-semibold">Ø{{ mc.screw_mm }}mm</span>
                  <span>Shot {{ mc.max_shot_cm3 }}cm³</span>
                  <span>Stroke {{ mc.max_inj_stroke_mm }}mm</span>
                  <span>Open {{ mc.max_opening_stroke_mm }}mm</span>
                  <span>Eject {{ mc.max_ejection_stroke_mm }}mm</span>
                  <span>{{ mc.max_inj_pressure_mpa }}MPa</span>
                </div>
              </div>
              <div class="flex items-center justify-end gap-1.5 pt-1.5 border-t border-[var(--hmi-border)]">
                <button
                  type="button"
                  class="px-2 py-1 rounded border border-[var(--hmi-border-strong)] text-[11px] text-[var(--hmi-text-muted)] hover:text-[var(--hmi-text)] cursor-pointer"
                  @click="importCommercialMachine(mc, false)"
                >
                  + {{ t('catalogAddVault') }}
                </button>
                <button
                  type="button"
                  class="px-2.5 py-1 rounded bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-[11px] cursor-pointer"
                  @click="importCommercialMachine(mc, true)"
                >
                  {{ t('catalogImportUse') }}
                </button>
              </div>
            </div>
          </template>
        </div>
      </div>
    </div>
  </div>
</template>
