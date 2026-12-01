<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  ChevronDown,
  ChevronRight,
  Copy,
  Download,
  Edit3,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
  Zap,
} from 'lucide-vue-next'
import type { MachineAsset, MoldAsset, PolymerAsset } from '../types/aicraft'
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
import { computeEffectiveShotWeight } from '../services/api'
import { useI18n } from '../i18n'

const { t, locale } = useI18n()

type VaultTab = 'machines' | 'molds' | 'polymers'
const activeSubTab = ref<VaultTab>('molds')
const showAdvanced = ref(false)
const fileInput = ref<HTMLInputElement | null>(null)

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
      machine_barrel_temperature_stage: 5,
      updatedAt: Date.now(),
    }
  } else if (kind === 'molds') {
    draftMold.value = {
      id,
      mold_no: 'MOLD-NEW-01',
      product_name: '',
      product_ave_thickness: 2.0,
      single_cavity_part_weight_g: 25,
      cavity_num: 2,
      runner_weight: 6,
      target_shot_weight_g: 56,
      product_max_length: 180,
      runner_type: 'cold',
      gate_thickness: 1.2,
      updatedAt: Date.now(),
    }
  } else {
    draftPolymer.value = {
      id,
      polymer_abbreviation: 'ABS',
      polymer_trademark: '',
      melt_density: 0.94,
      recommend_melt_temperature: 225,
      recommend_mold_temperature: 60,
      recommend_back_pressure: 6,
      updatedAt: Date.now(),
    }
  }
}

function openEditMachine(m: MachineAsset) {
  editingKind.value = 'machines'
  showAdvanced.value = false
  draftMachine.value = { ...m }
}

function openEditMold(mo: MoldAsset) {
  editingKind.value = 'molds'
  showAdvanced.value = false
  draftMold.value = { ...mo }
}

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
    showToast(locale.value === 'zh' ? '机台已保存到本地库' : 'Machine saved locally')
  } else if (editingKind.value === 'molds' && draftMold.value) {
    if (!draftMold.value.product_ave_thickness || draftMold.value.product_ave_thickness <= 0) return
    await saveMold(draftMold.value)
    showToast(locale.value === 'zh' ? '模具已保存到本地库' : 'Mold saved locally')
  } else if (editingKind.value === 'polymers' && draftPolymer.value) {
    if (!draftPolymer.value.polymer_abbreviation.trim()) return
    await savePolymer(draftPolymer.value)
    showToast(locale.value === 'zh' ? '材料已保存到本地库' : 'Material saved locally')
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
  showToast(locale.value === 'zh' ? '已导出本地工作区 JSON' : 'Workspace JSON exported')
}

async function handleImportChange(ev: Event) {
  const input = ev.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  try {
    const text = await file.text()
    const stats = await importWorkspaceJson(text)
    await refreshVault()
    showToast(
      locale.value === 'zh'
        ? `导入成功：${stats.machines}机 / ${stats.molds}模 / ${stats.polymers}料 / ${stats.runs}履历`
        : `Imported ${stats.machines} machines, ${stats.molds} molds, ${stats.polymers} polymers`,
    )
  } catch (err) {
    showToast(err instanceof Error ? err.message : 'Import failed')
  } finally {
    input.value = ''
  }
}

async function handleResetPresets() {
  await resetAllPresets()
  showToast(locale.value === 'zh' ? '已恢复默认预置资产' : 'Default industrial presets restored')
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

        <button
          type="button"
          class="px-3.5 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
          @click="openNew(activeSubTab)"
        >
          <Plus class="w-4 h-4" />
          {{ t('addNew') }}
        </button>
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
                <strong class="ml-1 text-[var(--hmi-text)]">{{ mo.gate_thickness ?? '—' }} mm</strong>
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
                <strong class="ml-1 text-[var(--hmi-text)]">{{ m.machine_barrel_temperature_stage ?? 5 }}</strong>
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
      <div class="hmi-panel w-full max-w-xl max-h-[90vh] overflow-y-auto p-5 space-y-4 shadow-2xl">
        <h2 class="font-display text-base font-bold text-[var(--hmi-text)] m-0">
          {{
            editingKind === 'machines'
              ? locale === 'zh'
                ? '编辑机台参数'
                : 'Configure Machine'
              : editingKind === 'molds'
                ? locale === 'zh'
                  ? '编辑模具与制品'
                  : 'Configure Mold & Part'
                : locale === 'zh'
                  ? '编辑材料物性'
                  : 'Configure Material'
          }}
        </h2>

        <!-- MOLD FORM -->
        <div v-if="editingKind === 'molds' && draftMold" class="space-y-3">
          <div class="text-[11px] font-semibold uppercase tracking-wider text-cyan-500">{{ t('coreFieldsTitle') }}</div>
          <div class="grid grid-cols-2 gap-3">
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-muted)]">Mold No *</span>
              <input v-model="draftMold.mold_no" class="hmi-input font-mono-num mt-0.5" />
            </label>
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-muted)]">{{ locale === 'zh' ? '产品名称' : 'Part Name' }}</span>
              <input v-model="draftMold.product_name" class="hmi-input mt-0.5" />
            </label>
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-muted)]">{{ t('wallThickness') }} *</span>
              <input v-model.number="draftMold.product_ave_thickness" type="number" step="0.1" class="hmi-input font-mono-num mt-0.5" />
            </label>
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-muted)]">{{ t('flowLength') }}</span>
              <input v-model.number="draftMold.product_max_length" type="number" step="5" class="hmi-input font-mono-num mt-0.5" />
            </label>
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-muted)]">{{ locale === 'zh' ? '单腔件重 (g)' : 'Single Part Weight (g)' }}</span>
              <input v-model.number="draftMold.single_cavity_part_weight_g" type="number" step="0.5" class="hmi-input font-mono-num mt-0.5" @change="syncShotFromFormula" />
            </label>
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-muted)]">{{ locale === 'zh' ? '模腔数' : 'Cavities' }}</span>
              <input v-model.number="draftMold.cavity_num" type="number" min="1" class="hmi-input font-mono-num mt-0.5" @change="syncShotFromFormula" />
            </label>
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-muted)]">{{ locale === 'zh' ? '冷流道重量 (g)' : 'Runner Weight (g)' }}</span>
              <input v-model.number="draftMold.runner_weight" type="number" step="0.5" min="0" class="hmi-input font-mono-num mt-0.5" @change="syncShotFromFormula" />
            </label>
            <label class="block">
              <span class="text-[11px] text-cyan-500 font-medium">{{ t('totalShotWeight') }}</span>
              <input v-model.number="draftMold.target_shot_weight_g" type="number" step="0.5" class="hmi-input font-mono-num mt-0.5" />
            </label>
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-muted)]">{{ locale === 'zh' ? '流道类型' : 'Runner Type' }}</span>
              <select v-model="draftMold.runner_type" class="hmi-input mt-0.5">
                <option value="cold">Cold Runner</option>
                <option value="hot">Hot Runner</option>
              </select>
            </label>
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-muted)]">{{ locale === 'zh' ? '浇口厚度 (mm)' : 'Gate Thickness (mm)' }}</span>
              <input v-model.number="draftMold.gate_thickness" type="number" step="0.1" class="hmi-input font-mono-num mt-0.5" />
            </label>
          </div>

          <button type="button" class="flex items-center gap-1 text-xs text-[var(--hmi-text-muted)] cursor-pointer pt-1" @click="showAdvanced = !showAdvanced">
            <component :is="showAdvanced ? ChevronDown : ChevronRight" class="w-3.5 h-3.5" />
            {{ t('advancedFieldsTitle') }}
          </button>
          <div v-if="showAdvanced" class="grid grid-cols-2 gap-3 pt-1">
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-soft)]">Max Thickness (mm)</span>
              <input v-model.number="draftMold.product_max_thickness" type="number" step="0.1" class="hmi-input font-mono-num mt-0.5" />
            </label>
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-soft)]">Min Thickness (mm)</span>
              <input v-model.number="draftMold.product_min_thickness" type="number" step="0.1" class="hmi-input font-mono-num mt-0.5" />
            </label>
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-soft)]">Projected Area (cm²)</span>
              <input v-model.number="draftMold.projected_area_cm2" type="number" step="5" class="hmi-input font-mono-num mt-0.5" />
            </label>
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-soft)]">Gate Count</span>
              <input v-model.number="draftMold.gate_num" type="number" min="1" class="hmi-input font-mono-num mt-0.5" />
            </label>
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-soft)]">Hot Runner Zones</span>
              <input v-model.number="draftMold.hot_runner_num" type="number" min="0" class="hmi-input font-mono-num mt-0.5" />
            </label>
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-soft)]">Target Cycle (s)</span>
              <input v-model.number="draftMold.inject_cycle_require" type="number" step="0.5" class="hmi-input font-mono-num mt-0.5" />
            </label>
          </div>
        </div>

        <!-- MACHINE FORM -->
        <div v-if="editingKind === 'machines' && draftMachine" class="space-y-3">
          <div class="text-[11px] font-semibold uppercase tracking-wider text-cyan-500">{{ t('coreFieldsTitle') }}</div>
          <div class="grid grid-cols-2 gap-3">
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-muted)]">Machine ID *</span>
              <input v-model="draftMachine.machine_serial_no" class="hmi-input font-mono-num mt-0.5" />
            </label>
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-muted)]">{{ locale === 'zh' ? '品牌 / 型号' : 'Brand / Model' }}</span>
              <input v-model="draftMachine.machine_trademark" class="hmi-input mt-0.5" />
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
              <span class="text-[11px] text-[var(--hmi-text-muted)]">{{ locale === 'zh' ? '最大射胶行程 (mm)' : 'Max Stroke (mm)' }}</span>
              <input v-model.number="draftMachine.injector_max_injection_stroke_mm" type="number" step="5" class="hmi-input font-mono-num mt-0.5" />
            </label>
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-muted)]">{{ locale === 'zh' ? '料筒加热区数量 (4或5)' : 'Barrel Heater Zones (count)' }}</span>
              <input v-model.number="draftMachine.machine_barrel_temperature_stage" type="number" min="3" max="8" class="hmi-input font-mono-num mt-0.5" />
            </label>
            <label class="block col-span-2">
              <span class="text-[11px] text-[var(--hmi-text-muted)]">{{ locale === 'zh' ? '驱动方式' : 'Drive Type' }}</span>
              <select v-model="draftMachine.power_method" class="hmi-input mt-0.5">
                <option value="hydraulic">Hydraulic / 液压</option>
                <option value="electric">All-Electric / 全电动</option>
                <option value="hybrid">Hybrid / 油电混合</option>
              </select>
            </label>
          </div>

          <button type="button" class="flex items-center gap-1 text-xs text-[var(--hmi-text-muted)] cursor-pointer pt-1" @click="showAdvanced = !showAdvanced">
            <component :is="showAdvanced ? ChevronDown : ChevronRight" class="w-3.5 h-3.5" />
            {{ t('advancedFieldsTitle') }}
          </button>
          <div v-if="showAdvanced" class="grid grid-cols-2 gap-3 pt-1">
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-soft)]">Max Pressure (MPa)</span>
              <input v-model.number="draftMachine.injector_max_injection_pressure" type="number" class="hmi-input font-mono-num mt-0.5" />
            </label>
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-soft)]">Max Velocity (mm/s)</span>
              <input v-model.number="draftMachine.injector_max_injection_velocity" type="number" class="hmi-input font-mono-num mt-0.5" />
            </label>
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-soft)]">Max Screw RPM</span>
              <input v-model.number="draftMachine.injector_max_screw_rotation_speed" type="number" class="hmi-input font-mono-num mt-0.5" />
            </label>
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-soft)]">Max Shot Vol (cm³)</span>
              <input v-model.number="draftMachine.injector_max_shot_volume_cm3" type="number" class="hmi-input font-mono-num mt-0.5" />
            </label>
          </div>
        </div>

        <!-- POLYMER FORM -->
        <div v-if="editingKind === 'polymers' && draftPolymer" class="space-y-3">
          <div class="text-[11px] font-semibold uppercase tracking-wider text-cyan-500">{{ t('coreFieldsTitle') }}</div>
          <div class="grid grid-cols-2 gap-3">
            <label class="block">
              <span class="text-[11px] text-cyan-500 font-medium">{{ locale === 'zh' ? '材料简称 (如 ABS/PC/PP) *' : 'Abbreviation (e.g. ABS) *' }}</span>
              <input v-model="draftPolymer.polymer_abbreviation" class="hmi-input font-mono-num mt-0.5" />
            </label>
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-muted)]">{{ locale === 'zh' ? '牌号 / 厂商' : 'Grade / Trademark' }}</span>
              <input v-model="draftPolymer.polymer_trademark" class="hmi-input mt-0.5" />
            </label>
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-muted)]">{{ locale === 'zh' ? '熔体密度 (g/cm³)' : 'Melt Density (g/cm³)' }}</span>
              <input v-model.number="draftPolymer.melt_density" type="number" step="0.01" class="hmi-input font-mono-num mt-0.5" />
            </label>
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-muted)]">{{ locale === 'zh' ? '推荐熔温 (°C)' : 'Rec. Melt Temp (°C)' }}</span>
              <input v-model.number="draftPolymer.recommend_melt_temperature" type="number" class="hmi-input font-mono-num mt-0.5" />
            </label>
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-muted)]">{{ locale === 'zh' ? '推荐模温 (°C)' : 'Rec. Mold Temp (°C)' }}</span>
              <input v-model.number="draftPolymer.recommend_mold_temperature" type="number" class="hmi-input font-mono-num mt-0.5" />
            </label>
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-muted)]">{{ locale === 'zh' ? '推荐背压 (MPa)' : 'Rec. Back Pressure (MPa)' }}</span>
              <input v-model.number="draftPolymer.recommend_back_pressure" type="number" step="0.5" class="hmi-input font-mono-num mt-0.5" />
            </label>
          </div>

          <button type="button" class="flex items-center gap-1 text-xs text-[var(--hmi-text-muted)] cursor-pointer pt-1" @click="showAdvanced = !showAdvanced">
            <component :is="showAdvanced ? ChevronDown : ChevronRight" class="w-3.5 h-3.5" />
            {{ t('advancedFieldsTitle') }}
          </button>
          <div v-if="showAdvanced" class="grid grid-cols-2 gap-3 pt-1">
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-soft)]">Min Melt Temp (°C)</span>
              <input v-model.number="draftPolymer.min_melt_temperature" type="number" class="hmi-input font-mono-num mt-0.5" />
            </label>
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-soft)]">Max Melt Temp (°C)</span>
              <input v-model.number="draftPolymer.max_melt_temperature" type="number" class="hmi-input font-mono-num mt-0.5" />
            </label>
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-soft)]">Shrinkage (%)</span>
              <input v-model.number="draftPolymer.shrinkage_percent" type="number" step="0.05" class="hmi-input font-mono-num mt-0.5" />
            </label>
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-soft)]">Ejection Temp (°C)</span>
              <input v-model.number="draftPolymer.ejection_temperature" type="number" class="hmi-input font-mono-num mt-0.5" />
            </label>
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-soft)]">Drying Temp (°C)</span>
              <input v-model.number="draftPolymer.drying_temp_c" type="number" class="hmi-input font-mono-num mt-0.5" />
            </label>
            <label class="block">
              <span class="text-[11px] text-[var(--hmi-text-soft)]">Drying Time (h)</span>
              <input v-model.number="draftPolymer.drying_time_h" type="number" step="0.5" class="hmi-input font-mono-num mt-0.5" />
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
  </div>
</template>
