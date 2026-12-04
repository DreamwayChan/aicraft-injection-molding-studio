export type Locale = 'en' | 'zh' | 'ja' | 'de' | 'es' | 'vi'
export type ThemeMode = 'dark' | 'light'
export type NavTab = 'workbench' | 'vault' | 'history' | 'api'
export type PressureUnit = 'MPa' | 'bar'
export type VelocityUnit = 'mm/s'
export type PositionUnit = 'mm'
export type DefectLevel = 'mild' | 'moderate' | 'severe' | 'critical'
export type PowerMethod = 'hydraulic' | 'electric' | 'hybrid'
export type RunnerType = 'cold' | 'hot'
export type MoldStructure = 'two_plate' | 'three_plate' | 'two_shot' | 'overmold' | 'insert' | 'stack'
export type TrialPhase = 'T1' | 'T2' | 'T3' | 'OQ' | 'PQ'
export type OptimizationObjective =
  | 'defect_elimination'
  | 'cycle_reduction'
  | 'low_stress_optical'
  | 'material_saving'
export type QualityGuardrail =
  | 'high_transparency'
  | 'low_residual_stress'
  | 'no_weld_line'
  | 'no_flash'
  | 'tight_dimension'
  | 'high_strength'
export type AppearanceGrade =
  | 'structural'
  | 'semi_cosmetic'
  | 'cosmetic'
  | 'high_gloss'
  | 'optical_transparent'
  | 'electroplating'
  | 'precision_dimensional'
export type PartFeature =
  | 'thin_wall'
  | 'thick_wall'
  | 'abrupt_wall_change'
  | 'deep_rib_boss'
  | 'metal_insert'
  | 'undercut'
  | 'long_flow'
  | 'flat_panel'
export type FlowBalance = 'good' | 'fair' | 'poor'
export type VentingCondition = 'good' | 'fair' | 'poor' | 'unknown'
export type Ul94Rating = 'none' | 'HB' | 'V-2' | 'V-1' | 'V-0' | '5VA' | '5VB'
export type ValveGateMode = 'none' | 'sync' | 'cascade'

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
  flame_retardant_ul94?: Ul94Rating
  regrind_percent?: number
  masterbatch_percent?: number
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
  max_opening_stroke_mm?: number
  max_closing_speed_mm_s?: number
  max_opening_speed_mm_s?: number
  max_ejection_stroke_mm?: number
  max_ejection_speed_mm_s?: number
  max_ejection_force_kn?: number
  max_plasticizing_g_s?: number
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
  hot_runner_zones?: number
  valve_num?: number
  valve_gate_mode?: ValveGateMode
  inject_cycle_require?: number
  product_length_mm?: number
  product_width_mm?: number
  product_height_mm?: number
  mold_structure?: MoldStructure
  mold_flow_balance?: FlowBalance
  venting_condition?: VentingCondition
  appearance_grade?: AppearanceGrade
  part_features?: PartFeature[]
  has_slider?: boolean
  has_lifter?: boolean
  has_core_pull?: boolean
  mold_ejector_stroke_mm?: number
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
  before?: number | string | null
  after?: number | string | null
  from?: number | string | null
  to?: number | string | null
  delta?: number | string
  reason?: string
}

export interface TrialContract {
  status: 'controlled_trial_only' | 'halt_check_tooling_or_machine' | string
  active_change_count: number
  verification_steps: string[]
  stop_conditions: string[]
  coupled_risk_warnings: string[]
  rollback_keys: string[]
  rollback_values: number[]
  rollback_summary: string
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
  trial_contract?: TrialContract
}

export interface HotRunnerSchedule {
  zones_count: number
  tip_type: 'open' | 'valve' | string
  manifold_temp_c: number
  drop_temp_c: number
  zone_labels: string[]
  zone_temps_c: number[]
  valve_count: number
  valve_mode?: 'sync' | 'cascade' | string
  valve_labels?: string[]
  valve_open_mm?: number[]
  valve_close_s?: number[]
  warnings?: string[]
}

export interface ToleranceBands {
  grade_tier: 'precision_optical' | 'standard' | string
  pressure_unit: string
  barrel_temp_tol_c: number
  hot_runner_temp_tol_c: number
  mold_temp_tol_c: number
  pressure_tol: number
  velocity_tol_mm_s: number
  vp_cushion_tol_mm: number
  hold_time_tol_s: number
  cool_cycle_tol_s: number
  clamp_force_tol_pct: number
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
  hot_runner_schedule?: HotRunnerSchedule | null
  tolerance_bands?: ToleranceBands | null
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
  objective?: OptimizationObjective
  qualityGuardrails?: QualityGuardrail[]
  maxCycleTimeS?: number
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
