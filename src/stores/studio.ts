import { computed, reactive, ref } from 'vue'
import type {
  EngineResponse,
  FieldMeasurements,
  KeyStatusInfo,
  MachineAsset,
  MoldAsset,
  NavTab,
  OptStrategy,
  OptimizationObjective,
  PolymerAsset,
  PressureUnit,
  QualityGuardrail,
  RunOverrides,
  RunRecord,
  SelectedDefect,
  ThemeMode,
  TrialPhase,
} from '../types/aicraft'
import { SHOWCASE_CASES } from '../data/presets'
import { db, ensureSeeded, restoreDefaultPresets, toStorable } from '../services/db'
import {
  ApiClientError,
  DEFAULT_API_BASE,
  buildFirstShotPayload,
  buildOptimizePayload,
  callFirstShot,
  callOptimize,
  computeEffectiveShotWeight,
  extractCurrentFlatParams,
  normalizeBaseUrl,
  verifyApiKey,
} from '../services/api'
import { setLocale } from '../i18n'
import { captureAttribution, trackStudioEvent } from '../services/analytics'

const SETTINGS_KEY = 'aicraft_studio_settings_v1'

interface StoredSettings {
  apiBaseUrl: string
  apiKey: string
  theme: ThemeMode
  pressureUnit: PressureUnit
  activeMachineId: string
  activeMoldId: string
  activePolymerId: string
  activeJobId: string
}

function defaultBaseUrl(): string {
  if (typeof window !== 'undefined' && window.location.hostname.includes('aicraft4injection.com')) {
    return window.location.origin
  }
  return DEFAULT_API_BASE
}

function loadSettings(): StoredSettings {
  const defaults: StoredSettings = {
    apiBaseUrl: defaultBaseUrl(),
    apiKey: '',
    theme: 'dark',
    pressureUnit: 'MPa',
    activeMachineId: 'mach-160t',
    activeMoldId: 'mold-auto-abs',
    activePolymerId: 'poly-abs',
    activeJobId: 'JOB-2026-001',
  }
  try {
    const raw = localStorage.getItem(SETTINGS_KEY)
    if (!raw) return defaults
    const parsed = JSON.parse(raw)
    return { ...defaults, ...parsed }
  } catch {
    return defaults
  }
}

function applyThemeClass(theme: ThemeMode) {
  if (typeof document === 'undefined') return
  const root = document.documentElement
  if (theme === 'dark') {
    root.classList.add('dark')
  } else {
    root.classList.remove('dark')
  }
}

const initialSettings = loadSettings()
applyThemeClass(initialSettings.theme)

export const studioState = reactive({
  initialized: false,
  activeTab: 'workbench' as NavTab,
  keyModalOpen: false,
  keyModalInitialTab: 'key' as 'key' | 'claim',
  apiDrawerOpen: false,

  // Settings
  apiBaseUrl: initialSettings.apiBaseUrl,
  apiKey: initialSettings.apiKey,
  theme: initialSettings.theme,
  pressureUnit: initialSettings.pressureUnit as PressureUnit,
  activeMachineId: initialSettings.activeMachineId,
  activeMoldId: initialSettings.activeMoldId,
  activePolymerId: initialSettings.activePolymerId,
  activeJobId: initialSettings.activeJobId,

  // Key verification
  keyStatus: null as KeyStatusInfo | null,
  keyError: '' as string,
  verifyingKey: false,

  // Local IndexedDB lists
  machines: [] as MachineAsset[],
  molds: [] as MoldAsset[],
  polymers: [] as PolymerAsset[],
  runs: [] as RunRecord[],

  // Active workbench session
  isShowcaseMode: true,
  activeShowcaseId: SHOWCASE_CASES[0].id,
  activeShowcaseStage: 't1' as 't1' | 't2',

  // Quick overrides for current run
  overrides: {
    product_ave_thickness: undefined,
    injector_screw_diameter_mm: undefined,
    target_shot_weight_g: undefined,
    product_max_length: undefined,
    machine_clamp_force_ton: undefined,
    projected_area_cm2: undefined,
    runner_projected_area_cm2: undefined,
    part_geometry: undefined,
    actual_mould_temp: undefined,
    dose_efficiency: undefined,
    injection_stage: undefined,
    holding_stage: undefined,
    metering_stage: undefined,
    init_strategy: undefined,
    phase: undefined,
  } as RunOverrides,

  // Defect & Multi-objective tuning state
  selectedDefects: [] as SelectedDefect[],
  optimizationObjective: 'defect_elimination' as OptimizationObjective,
  optStrategy: 'auto' as OptStrategy,
  maxCycleTimeS: undefined as number | undefined,
  targetYieldPercent: undefined as number | undefined,
  qualityGuardrails: [] as QualityGuardrail[],
  measurements: {} as FieldMeasurements,

  // Current displayed calculation
  currentRun: null as RunRecord | null,
  loadingCalc: false,
  calcError: '' as string,
  calcErrorCode: '' as string,
  toastMessage: '' as string,
})

let toastTimer: number | null = null

export function showToast(msg: string) {
  studioState.toastMessage = msg
  if (toastTimer) window.clearTimeout(toastTimer)
  toastTimer = window.setTimeout(() => {
    studioState.toastMessage = ''
  }, 3200)
}

function persistSettings() {
  const payload: StoredSettings = {
    apiBaseUrl: studioState.apiBaseUrl,
    apiKey: studioState.apiKey,
    theme: studioState.theme,
    pressureUnit: studioState.pressureUnit,
    activeMachineId: studioState.activeMachineId,
    activeMoldId: studioState.activeMoldId,
    activePolymerId: studioState.activePolymerId,
    activeJobId: studioState.activeJobId,
  }
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(payload))
  } catch {
    // ignore storage quota errors
  }
}

export const activeMachine = computed<MachineAsset | undefined>(() =>
  studioState.machines.find((m) => m.id === studioState.activeMachineId) || studioState.machines[0],
)

export const activeMold = computed<MoldAsset | undefined>(() =>
  studioState.molds.find((m) => m.id === studioState.activeMoldId) || studioState.molds[0],
)

export const activePolymer = computed<PolymerAsset | undefined>(() =>
  studioState.polymers.find((p) => p.id === studioState.activePolymerId) || studioState.polymers[0],
)

export function makeShowcaseRunRecord(caseId: string, stage: 't1' | 't2'): RunRecord {
  const sc = SHOWCASE_CASES.find((c) => c.id === caseId) || SHOWCASE_CASES[0]
  const machine = studioState.machines.find((m) => m.id === sc.machineId) || studioState.machines[0]
  const mold = studioState.molds.find((m) => m.id === sc.moldId) || studioState.molds[0]
  const polymer = studioState.polymers.find((p) => p.id === sc.polymerId) || studioState.polymers[0]

  const fsPayload =
    machine && mold && polymer
      ? buildFirstShotPayload({
          jobId: sc.jobId,
          machine,
          mold,
          polymer,
          pressureUnit: 'MPa',
        })
      : {}

  if (stage === 't1') {
    return {
      id: `showcase-${sc.id}-t1`,
      jobId: sc.jobId,
      round: 1,
      phase: 'T1',
      mode: 'first_shot',
      isDemo: true,
      createdAt: Date.now(),
      machineId: sc.machineId,
      machineLabel: machine
        ? `${machine.machine_serial_no} (${machine.machine_clamp_force_ton || '?'}T · Ø${machine.injector_screw_diameter_mm})`
        : sc.tag,
      moldId: sc.moldId,
      moldLabel: mold ? `${mold.mold_no} · ${mold.product_name || ''}` : sc.labels.en,
      polymerId: sc.polymerId,
      polymerLabel: polymer
        ? `${polymer.polymer_abbreviation} ${polymer.polymer_trademark || ''}`.trim()
        : '',
      pressureUnit: 'MPa',
      requestBody: fsPayload,
      response: sc.firstShot,
    }
  }

  const optPayload =
    machine && mold && polymer
      ? buildOptimizePayload({
          jobId: sc.jobId,
          processNo: sc.firstShot.process_no,
          previousResponse: sc.firstShot,
          useArchiveLink: true,
          defects: sc.optimizeDefects,
          machine,
          mold,
          polymer,
          pressureUnit: 'MPa',
          phase: 'T2',
        })
      : {}

  return {
    id: `showcase-${sc.id}-t2`,
    jobId: sc.jobId,
    round: 2,
    phase: 'T2',
    mode: 'optimize',
    isDemo: true,
    createdAt: Date.now(),
    machineId: sc.machineId,
    machineLabel: machine
      ? `${machine.machine_serial_no} (${machine.machine_clamp_force_ton || '?'}T · Ø${machine.injector_screw_diameter_mm})`
      : sc.tag,
    moldId: sc.moldId,
    moldLabel: mold ? `${mold.mold_no} · ${mold.product_name || ''}` : sc.labels.en,
    polymerId: sc.polymerId,
    polymerLabel: polymer
      ? `${polymer.polymer_abbreviation} ${polymer.polymer_trademark || ''}`.trim()
      : '',
    pressureUnit: 'MPa',
    defects: sc.optimizeDefects,
    requestBody: optPayload,
    response: sc.optimize,
    previousParams: extractCurrentFlatParams(sc.firstShot),
  }
}

export function loadShowcaseCase(caseId: string, stage: 't1' | 't2' = 't1', fromUser = false) {
  const sc = SHOWCASE_CASES.find((c) => c.id === caseId) || SHOWCASE_CASES[0]
  if (fromUser) {
    trackStudioEvent('studio_demo_switch', { case: sc.id, stage })
  }
  studioState.isShowcaseMode = true
  studioState.activeShowcaseId = sc.id
  studioState.activeShowcaseStage = stage
  studioState.activeMachineId = sc.machineId
  studioState.activeMoldId = sc.moldId
  studioState.activePolymerId = sc.polymerId
  studioState.overrides = {
    product_ave_thickness: undefined,
    injector_screw_diameter_mm: undefined,
    target_shot_weight_g: undefined,
    product_max_length: undefined,
    machine_clamp_force_ton: undefined,
    projected_area_cm2: undefined,
    runner_projected_area_cm2: undefined,
    part_geometry: undefined,
    actual_mould_temp: undefined,
    dose_efficiency: undefined,
    injection_stage: undefined,
    holding_stage: undefined,
    metering_stage: undefined,
    init_strategy: undefined,
    phase: undefined,
  }
  studioState.selectedDefects =
    stage === 't2'
      ? sc.optimizeDefects.map((d) => ({ position: 'unspecified', ...d }))
      : []
  studioState.optimizationObjective = 'defect_elimination'
  studioState.optStrategy = 'fuzzy'
  studioState.maxCycleTimeS = undefined
  studioState.targetYieldPercent = undefined
  studioState.qualityGuardrails = []
  studioState.currentRun = makeShowcaseRunRecord(sc.id, stage)
  studioState.calcError = ''
  studioState.calcErrorCode = ''
}

export async function refreshVault() {
  const [machines, molds, polymers, runs] = await Promise.all([
    db.machines.orderBy('updatedAt').reverse().toArray(),
    db.molds.orderBy('updatedAt').reverse().toArray(),
    db.polymers.orderBy('updatedAt').reverse().toArray(),
    db.runs.orderBy('createdAt').reverse().toArray(),
  ])
  studioState.machines = machines
  studioState.molds = molds
  studioState.polymers = polymers
  studioState.runs = runs
}

export async function initStudio() {
  if (studioState.initialized) return
  await ensureSeeded()
  await refreshVault()

  // Hash route sync
  syncTabFromHash()
  if (typeof window !== 'undefined') {
    window.addEventListener('hashchange', syncTabFromHash)
  }

  // Load latest live run if user already ran one, else load interactive showcase
  if (studioState.runs.length > 0 && studioState.apiKey) {
    studioState.isShowcaseMode = false
    studioState.currentRun = studioState.runs[0]
  } else {
    loadShowcaseCase(SHOWCASE_CASES[0].id, 't1')
  }

  studioState.initialized = true
  captureAttribution()
  trackStudioEvent('studio_open', {
    has_key: Boolean(studioState.apiKey.trim()),
    theme: studioState.theme,
  })

  // Silently verify saved key in background (0 quota cost via GET /v1/me)
  if (studioState.apiKey.trim()) {
    void checkCurrentKey(true)
  }
}

function syncTabFromHash() {
  if (typeof window === 'undefined') return
  const h = window.location.hash.replace(/^#\/?/, '')
  if (h === 'workbench' || h === 'vault' || h === 'history' || h === 'api') {
    studioState.activeTab = h
  }
}

export function setActiveTab(tab: NavTab) {
  studioState.activeTab = tab
  if (typeof window !== 'undefined') {
    window.location.hash = `#/${tab}`
  }
}

export function toggleTheme() {
  studioState.theme = studioState.theme === 'dark' ? 'light' : 'dark'
  applyThemeClass(studioState.theme)
  persistSettings()
}

export function setPressureUnit(unit: PressureUnit) {
  studioState.pressureUnit = unit
  persistSettings()
}

export function selectLocale(loc: import('../types/aicraft').Locale) {
  setLocale(loc)
}

export function selectAssets(partial: {
  machineId?: string
  moldId?: string
  polymerId?: string
  jobId?: string
}) {
  if (partial.machineId) {
    studioState.activeMachineId = partial.machineId
    studioState.overrides.injector_screw_diameter_mm = undefined
    studioState.overrides.machine_clamp_force_ton = undefined
  }
  if (partial.moldId) {
    studioState.activeMoldId = partial.moldId
    studioState.overrides.product_ave_thickness = undefined
    studioState.overrides.target_shot_weight_g = undefined
    studioState.overrides.product_max_length = undefined
  }
  if (partial.polymerId) {
    studioState.activePolymerId = partial.polymerId
  }
  if (partial.jobId !== undefined) {
    studioState.activeJobId = partial.jobId
  }
  persistSettings()
}

export function openKeyModal(tab: 'key' | 'claim' = 'key') {
  studioState.keyModalInitialTab = tab
  studioState.keyModalOpen = true
  trackStudioEvent('studio_key_modal', { tab })
}

export async function saveAndVerifyKey(apiKey: string, apiBaseUrl?: string): Promise<boolean> {
  studioState.apiKey = apiKey.trim()
  if (apiBaseUrl !== undefined) {
    studioState.apiBaseUrl = normalizeBaseUrl(apiBaseUrl)
  }
  persistSettings()
  return checkCurrentKey(false)
}

export function disconnectKey() {
  studioState.apiKey = ''
  studioState.keyStatus = null
  studioState.keyError = ''
  persistSettings()
}

export async function checkCurrentKey(silent = false): Promise<boolean> {
  if (!studioState.apiKey.trim()) {
    studioState.keyStatus = null
    studioState.keyError = ''
    return false
  }
  studioState.verifyingKey = true
  studioState.keyError = ''
  try {
    const info = await verifyApiKey(studioState.apiBaseUrl, studioState.apiKey)
    studioState.keyStatus = info
    return true
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Verification failed'
    studioState.keyError = msg
    studioState.keyStatus = null
    if (!silent) {
      showToast(msg)
    }
    return false
  } finally {
    studioState.verifyingKey = false
  }
}

export async function executeFirstShot(): Promise<boolean> {
  if (!studioState.apiKey.trim()) {
    openKeyModal('claim')
    return false
  }
  const machine = activeMachine.value
  const mold = activeMold.value
  const polymer = activePolymer.value
  if (!machine || !mold || !polymer) return false

  studioState.loadingCalc = true
  studioState.calcError = ''
  studioState.calcErrorCode = ''

  const chosenPhase: TrialPhase = studioState.overrides.phase || 'T1'
  const payload = buildFirstShotPayload({
    jobId: studioState.activeJobId,
    machine,
    mold,
    polymer,
    pressureUnit: studioState.pressureUnit,
    phase: chosenPhase,
    optimizationObjective: studioState.optimizationObjective,
    maxCycleTimeS: studioState.maxCycleTimeS,
    targetYieldPercent: studioState.targetYieldPercent,
    qualityGuardrails: studioState.qualityGuardrails,
    overrides: studioState.overrides,
  })

  try {
    const response = await callFirstShot(studioState.apiBaseUrl, studioState.apiKey, payload)
    updateQuotaFromResponse(response)

    const record = toStorable<RunRecord>({
      id: `run-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      jobId: studioState.activeJobId.trim() || `JOB-${Date.now().toString().slice(-4)}`,
      round: 1,
      phase: chosenPhase,
      mode: 'first_shot',
      isDemo: false,
      createdAt: Date.now(),
      machineId: machine.id,
      machineLabel: `${machine.machine_serial_no} (${overridesOr(studioState.overrides.machine_clamp_force_ton, machine.machine_clamp_force_ton)}T · Ø${overridesOr(studioState.overrides.injector_screw_diameter_mm, machine.injector_screw_diameter_mm)})`,
      moldId: mold.id,
      moldLabel: `${mold.mold_no} · ${mold.product_name || ''}`.trim(),
      polymerId: polymer.id,
      polymerLabel: `${polymer.polymer_abbreviation} ${polymer.polymer_trademark || ''}`.trim(),
      pressureUnit: studioState.pressureUnit,
      requestBody: payload,
      response,
    })
    await db.runs.put(record)
    await refreshVault()

    studioState.isShowcaseMode = false
    studioState.currentRun = record
    studioState.selectedDefects = []
    return true
  } catch (err) {
    handleCalcError(err)
    return false
  } finally {
    studioState.loadingCalc = false
  }
}

export async function executeOptimize(): Promise<boolean> {
  if (!studioState.apiKey.trim()) {
    openKeyModal('claim')
    return false
  }
  if (
    studioState.selectedDefects.length === 0 &&
    studioState.optimizationObjective === 'defect_elimination'
  ) {
    return false
  }
  const machine = activeMachine.value
  const mold = activeMold.value
  const polymer = activePolymer.value
  if (!machine || !mold || !polymer) return false

  const baseRun = studioState.currentRun
  const nextRound = baseRun && !baseRun.isDemo ? baseRun.round + 1 : 2
  const nextPhase: TrialPhase = studioState.overrides.phase || (nextRound === 2 ? 'T2' : 'T3')

  studioState.loadingCalc = true
  studioState.calcError = ''
  studioState.calcErrorCode = ''

  const payload = buildOptimizePayload({
    jobId: studioState.activeJobId,
    processNo: baseRun && !baseRun.isDemo ? baseRun.response.process_no : undefined,
    previousResponse: baseRun?.response ?? null,
    useArchiveLink: Boolean(baseRun && !baseRun.isDemo),
    defects: studioState.selectedDefects,
    optimizationObjective: studioState.optimizationObjective,
    optStrategy: studioState.optStrategy,
    maxCycleTimeS: studioState.maxCycleTimeS,
    targetYieldPercent: studioState.targetYieldPercent,
    qualityGuardrails: studioState.qualityGuardrails,
    measurements: studioState.measurements,
    machine,
    mold,
    polymer,
    pressureUnit: studioState.pressureUnit,
    phase: nextPhase,
    overrides: studioState.overrides,
  })

  try {
    const response = await callOptimize(studioState.apiBaseUrl, studioState.apiKey, payload)
    updateQuotaFromResponse(response)

    if (baseRun?.response?.parameters?.length) {
      const presentKeys = new Set((response.parameters || []).map((p) => p.key))
      const carryGroups = new Set(['clamping', 'closing', 'opening', 'ejection'])
      for (const p of baseRun.response.parameters) {
        if (carryGroups.has(p.group) && !presentKeys.has(p.key)) {
          response.parameters.push({ ...p })
        }
      }
    }
    if (!response.tolerance_bands && baseRun?.response?.tolerance_bands) {
      response.tolerance_bands = baseRun.response.tolerance_bands
    }

    const prevFlat = baseRun ? extractCurrentFlatParams(baseRun.response) : undefined
    const record = toStorable<RunRecord>({
      id: `run-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      jobId: baseRun && !baseRun.isDemo ? baseRun.jobId : studioState.activeJobId,
      round: nextRound,
      phase: nextPhase,
      mode: 'optimize',
      objective: studioState.optimizationObjective,
      qualityGuardrails: [...studioState.qualityGuardrails],
      maxCycleTimeS: studioState.maxCycleTimeS,
      isDemo: false,
      createdAt: Date.now(),
      machineId: machine.id,
      machineLabel: `${machine.machine_serial_no} (${machine.machine_clamp_force_ton || '?'}T · Ø${machine.injector_screw_diameter_mm})`,
      moldId: mold.id,
      moldLabel: `${mold.mold_no} · ${mold.product_name || ''}`.trim(),
      polymerId: polymer.id,
      polymerLabel: `${polymer.polymer_abbreviation} ${polymer.polymer_trademark || ''}`.trim(),
      pressureUnit: studioState.pressureUnit,
      defects: studioState.selectedDefects.map((d) => ({ ...d })),
      measurements: { ...studioState.measurements },
      requestBody: payload,
      response,
      previousParams: prevFlat,
    })
    await db.runs.put(record)
    await refreshVault()

    studioState.isShowcaseMode = false
    studioState.currentRun = record
    return true
  } catch (err) {
    handleCalcError(err)
    return false
  } finally {
    studioState.loadingCalc = false
  }
}

function overridesOr(a: number | undefined, b: number | undefined): string {
  const val = a ?? b
  return val !== undefined ? String(val) : '?'
}

function updateQuotaFromResponse(resp: EngineResponse) {
  if (typeof resp.quota_remaining === 'number' && studioState.keyStatus) {
    studioState.keyStatus = {
      ...studioState.keyStatus,
      quota_remaining: resp.quota_remaining,
      quota_used: Math.max(0, studioState.keyStatus.quota_limit - resp.quota_remaining),
      checkedAt: Date.now(),
    }
  }
}

function handleCalcError(err: unknown) {
  if (err instanceof ApiClientError) {
    studioState.calcError = err.message
    studioState.calcErrorCode = err.code
    if (typeof err.quotaRemaining === 'number' && studioState.keyStatus) {
      studioState.keyStatus = {
        ...studioState.keyStatus,
        quota_remaining: err.quotaRemaining,
      }
    }
    if (err.status === 401 || err.status === 402 || err.status === 403) {
      openKeyModal(err.status === 401 ? 'key' : 'claim')
    }
  } else {
    studioState.calcError = err instanceof Error ? err.message : 'Network error calling AICraft API'
    studioState.calcErrorCode = 'NETWORK_ERROR'
  }
}

export function loadRunIntoCockpit(run: RunRecord) {
  studioState.isShowcaseMode = Boolean(run.isDemo)
  studioState.currentRun = run
  studioState.activeMachineId = run.machineId
  studioState.activeMoldId = run.moldId
  studioState.activePolymerId = run.polymerId
  studioState.activeJobId = run.jobId
  studioState.selectedDefects = run.defects ? run.defects.map((d) => ({ ...d })) : []
  studioState.optimizationObjective = run.objective || 'defect_elimination'
  studioState.qualityGuardrails = run.qualityGuardrails ? [...run.qualityGuardrails] : []
  studioState.maxCycleTimeS = run.maxCycleTimeS
  studioState.measurements = run.measurements ? { ...run.measurements } : {}
  studioState.calcError = ''
  studioState.calcErrorCode = ''
  setActiveTab('workbench')
}

export async function saveMachine(asset: MachineAsset) {
  await db.machines.put(toStorable({ ...asset, updatedAt: Date.now() }))
  await refreshVault()
}

export async function deleteMachine(id: string) {
  await db.machines.delete(id)
  await refreshVault()
  if (studioState.activeMachineId === id && studioState.machines[0]) {
    selectAssets({ machineId: studioState.machines[0].id })
  }
}

export async function saveMold(asset: MoldAsset) {
  await db.molds.put(toStorable({ ...asset, updatedAt: Date.now() }))
  await refreshVault()
}

export async function deleteMold(id: string) {
  await db.molds.delete(id)
  await refreshVault()
  if (studioState.activeMoldId === id && studioState.molds[0]) {
    selectAssets({ moldId: studioState.molds[0].id })
  }
}

export async function savePolymer(asset: PolymerAsset) {
  await db.polymers.put(toStorable({ ...asset, updatedAt: Date.now() }))
  await refreshVault()
}

export async function deletePolymer(id: string) {
  await db.polymers.delete(id)
  await refreshVault()
  if (studioState.activePolymerId === id && studioState.polymers[0]) {
    selectAssets({ polymerId: studioState.polymers[0].id })
  }
}

export async function deleteRun(id: string) {
  await db.runs.delete(id)
  await refreshVault()
  if (studioState.currentRun?.id === id) {
    if (studioState.runs[0]) {
      studioState.currentRun = studioState.runs[0]
    } else {
      loadShowcaseCase(SHOWCASE_CASES[0].id, 't1')
    }
  }
}

export async function resetAllPresets() {
  await restoreDefaultPresets()
  await refreshVault()
}

export const effectiveShotWeightPreview = computed(() => {
  if (studioState.overrides.target_shot_weight_g && studioState.overrides.target_shot_weight_g > 0) {
    return studioState.overrides.target_shot_weight_g
  }
  if (!activeMold.value) return undefined
  return computeEffectiveShotWeight(activeMold.value)
})

export const isPrinting = ref(false)
export function triggerPrintSetupSheet() {
  if (typeof window === 'undefined') return
  trackStudioEvent('studio_print_sheet', { mode: studioState.currentRun?.mode || 'first_shot' })
  window.print()
}
