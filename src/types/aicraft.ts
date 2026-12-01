export type Locale = 'en' | 'zh' | 'ja' | 'de' | 'es' | 'vi'
export type ThemeMode = 'dark' | 'light'
export type NavTab = 'workbench' | 'vault' | 'history' | 'api'
export type PressureUnit = 'MPa' | 'bar'
export type VelocityUnit = 'mm/s'
export type PositionUnit = 'mm'
export type DefectLevel = 'mild' | 'moderate' | 'severe' | 'critical'
export type PowerMethod = 'hydraulic' | 'electric' | 'hybrid'
export type RunnerType = 'cold' | 'hot'
export type TrialPhase = 'T1' | 'T2' | 'T3' | 'OQ' | 'PQ'

export interface PolymerAsset {
  id: string
  isPreset?: boolean
  // Core algorithm fields
  polymer_abbreviation: string
  polymer_trademark?: string
  melt_density?: number
  recommend_melt_temperature?: number
  recommend_mold_temperature?: number
  // Advanced physics overrides (collapsible)
  recommend_back_pressure?: number
  min_melt_temperature?: number
  max_melt_temperature?: number
  shrinkage_percent?: number
  ejection_temperature?: number
  thermal_diffusivity?: number
  drying_temp_c?: number
  drying_time_h?: number
  filler?: string
  filler_percentage?: number
  notes?: string
  updatedAt: number
}

export interface MachineAsset {
  id: string
  isPreset?: boolean
  // Core algorithm fields
  machine_serial_no: string
  machine_trademark?: string
  machine_type?: string
  machine_clamp_force_ton?: number
  power_method?: PowerMethod
  injector_screw_diameter_mm: number
  injector_max_injection_stroke_mm?: number
  machine_barrel_temperature_stage?: number
  // Advanced machine limits (collapsible)
  injector_max_shot_volume_cm3?: number
  injector_max_injection_pressure?: number
  injector_max_injection_velocity?: number
  injector_max_screw_rotation_speed?: number
  machine_max_injection_stage?: number
  machine_max_holding_stage?: number
  machine_max_metering_stage?: number
  notes?: string
  updatedAt: number
}

export interface MoldAsset {
  id: string
  isPreset?: boolean
  // Core algorithm fields
  mold_no: string
  product_name?: string
  product_ave_thickness: number
  // Shot mass: either total or part * cavities + runner
  target_shot_weight_g?: number
  single_cavity_part_weight_g?: number
  cavity_num?: number
  runner_weight?: number
  product_max_length?: number
  runner_type?: RunnerType
  gate_thickness?: number
  // Advanced geometry (collapsible)
  product_max_thickness?: number
  product_min_thickness?: number
  projected_area_cm2?: number
  gate_type?: string
  gate_num?: number
  hot_runner_num?: number
  valve_num?: number
  inject_cycle_require?: number
  notes?: string
  updatedAt: number
}

export interface SelectedDefect {
  desc: string
  level: DefectLevel
  position?: string
  feedback?: 'good' | 'bad' | 'unchanged'
}

export interface FieldMeasurements {
  actual_mould_temp?: number
  actual_injection_peak_pressure?: number
  actual_fast_injection_speed?: number
  min_buffer_position?: number
  actual_vp_position?: number
  actual_product_weight?: number
}

export interface ParameterReading {
  key: string
  name: string
  value: number | string | null
  unit: string
  group: string
}

export interface ThinkingParamChange {
  key: string
  before?: number | string
  after?: number | string
  delta?: number | string
  reason?: string
}

export interface ThinkingStabilityMargin {
  key?: string
  label?: string
  ratio?: number
  margin?: number
  status?: string
  detail?: string
}

export interface RecommendThinking {
  logic_id?: string
  logic_name?: string
  summary?: string
  steps?: string[]
  param_changes?: ThinkingParamChange[]
  fill_window?: Record<string, unknown>
  stability?: {
    level?: string
    score?: number
    margins?: ThinkingStabilityMargin[]
    [key: string]: unknown
  }
  candidate_rules?: Array<Record<string, unknown>>
}

export interface EngineResponse {
  api_version?: string
  status: number
  code?: string
  msg?: string
  method?: string | null
  confidence?: string | null
  summary: string
  parameters: ParameterReading[]
  thinking?: RecommendThinking | null
  data: Record<string, unknown>
  process_no?: string
  process_index_id?: number | string
  quota_charged?: boolean
  quota_remaining?: number
  notes?: string[]
}

export interface RunRecord {
  id: string
  jobId: string
  round: number
  phase: TrialPhase
  mode: 'first_shot' | 'optimize'
  isDemo?: boolean
  createdAt: number
  machineId: string
  machineLabel: string
  moldId: string
  moldLabel: string
  polymerId: string
  polymerLabel: string
  pressureUnit: PressureUnit
  defects?: SelectedDefect[]
  measurements?: FieldMeasurements
  requestBody: Record<string, unknown>
  response: EngineResponse
  previousParams?: Record<string, number>
}

export interface KeyStatusInfo {
  valid: boolean
  plan: string
  key_prefix: string
  email_masked: string
  quota_limit: number
  quota_used: number
  quota_remaining: number
  period_end: string | null
  checkedAt: number
}

export interface StudioSettings {
  apiBaseUrl: string
  apiKey: string
  locale: Locale
  theme: ThemeMode
  pressureUnit: PressureUnit
  velocityUnit: VelocityUnit
  positionUnit: PositionUnit
  activeMachineId: string
  activeMoldId: string
  activePolymerId: string
  activeJobId: string
}
