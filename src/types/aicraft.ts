export type Locale = 'en' | 'zh' | 'ja' | 'de' | 'es' | 'vi'
export type ThemeMode = 'dark' | 'light'
export type NavTab = 'workbench' | 'vault' | 'history' | 'api'
export type PressureUnit = 'MPa' | 'bar'
export type VelocityUnit = 'mm/s'
export type PositionUnit = 'mm'
export type DefectLevel = 'mild' | 'moderate' | 'severe' | 'critical'
export type DefectPosition = 'unspecified' | 'near_gate' | 'part_body' | 'far_gate'
export type DefectFeedback = 'good' | 'unchanged' | 'bad'
export type PartGeometry = 'plate' | 'cylinder'
export type DefectSymptom =
  | 'moisture_silver'
  | 'degradation_yellow'
  | 'gate_blush'
  | 'trapped_air'
  | 'cold_hesitation'
  | 'suckback_air'
export type PowerMethod = 'hydraulic' | 'electric' | 'hybrid'
export type RunnerType = 'cold' | 'hot' | 'hot_to_cold'
export type GateShape = 'rectangle' | 'circle'
export type CrystallinityType =
  | 'crystalline'
  | 'semi_crystalline'
  | 'amorphous'
  | 'liquid_crystal'
  | 'elastomer'
export type ThermalSensitivity = 'low' | 'medium' | 'high'
export type ScrewRotationUnit = 'rpm' | '%'
export type InitStrategy = 'profile' | 'auto' | 'midpoint' | 'legacy'
export type OptStrategy = 'fuzzy' | 'auto' | 'tsk' | 'hybrid' | 'bayesian'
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
  crystallinity?: CrystallinityType
  polymer_type?: string
  melt_density?: number
  solid_density?: number
  recommend_melt_temperature?: number
  recommend_mold_temperature?: number
  recommend_shear_linear_speed?: number
  // Advanced physics overrides (collapsible)
  recommend_back_pressure?: number
  recommend_injection_rate?: number
  min_melt_temperature?: number
  max_melt_temperature?: number
  min_mold_temperature?: number
  max_mold_temperature?: number
  max_sheer_rate?: number
  max_sheer_stress?: number
  thermal_sensitivity?: ThermalSensitivity
  degradation_temperature?: number
  barrel_residence_time?: number
  shrinkage_percent?: number
  average_vertical_shrinkage?: number
  ejection_temperature?: number
  thermal_diffusivity?: number
  drying_temp_c?: number
  drying_time_h?: number
  filler?: string
  filler_type?: string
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
  injector_max_holding_pressure?: number
  injector_max_set_holding_pressure?: number
  machine_barrel_temperature_stage?: number
  machine_max_injection_stage?: number
  machine_max_holding_stage?: number
  machine_max_metering_stage?: number
  machine_max_opening_and_clamping_stage?: number
  machine_max_ejector_stage?: number
  // Advanced machine limits (collapsible)
  injector_max_shot_volume_cm3?: number
  injector_max_injection_pressure?: number
  injector_max_set_injection_pressure?: number
  injector_max_injection_velocity?: number
  injector_max_holding_velocity?: number
  injector_max_screw_rotation_speed?: number
  screw_rotation_unit?: ScrewRotationUnit
  injector_max_set_metering_pressure?: number
  injector_max_decompression_pressure?: number
  injector_max_set_decompression_pressure?: number
  after_metering_suckback_mm?: number
  response_time?: number
  dose_efficiency?: number
  max_opening_stroke_mm?: number
  max_closing_speed_mm_s?: number
  max_closing_pressure_mpa?: number
  max_opening_speed_mm_s?: number
  max_opening_pressure_mpa?: number
  max_ejection_stroke_mm?: number
  max_ejection_speed_mm_s?: number
  max_ejection_force_kn?: number
  max_plasticizing_g_s?: number
  intensification_ratio?: number
  use_small_size?: boolean
  cylinder_numer?: number
  cylinder_diameter?: number
  piston_rod_diameter?: number
  notes?: string
  updatedAt: number
}

export interface MoldAsset {
  id: string
  isPreset?: boolean
  // Core algorithm fields
  mold_no: string
  product_name?: string
  product_no?: string
  product_ave_thickness: number
  // Shot mass: either total or part * cavities + runner
  target_shot_weight_g?: number
  single_cavity_part_weight_g?: number
  cavity_num?: number
  runner_weight?: number
  runner_length?: number
  product_max_length?: number
  flow_length?: number
  runner_type?: RunnerType
  gate_type?: string
  gate_shape?: GateShape
  gate_num?: number
  gate_area?: number
  gate_length?: number
  gate_width?: number
  gate_radius?: number
  gate_thickness?: number
  gate_depth?: number
  // Advanced geometry (collapsible)
  product_max_thickness?: number
  product_min_thickness?: number
  projected_area_cm2?: number
  runner_projected_area_cm2?: number
  part_geometry?: PartGeometry
  hot_runner_num?: number
  hot_runner_zones?: number
  valve_num?: number
  valve_gate_mode?: ValveGateMode
  valve_gate_fractions?: number[]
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
  position?: DefectPosition | string
  symptom?: DefectSymptom
  feedback?: DefectFeedback
}

export interface RunOverrides {
  product_ave_thickness?: number
  injector_screw_diameter_mm?: number
  target_shot_weight_g?: number
  product_max_length?: number
  machine_clamp_force_ton?: number
  projected_area_cm2?: number
  runner_projected_area_cm2?: number
  part_geometry?: PartGeometry
  actual_mould_temp?: number
  dose_efficiency?: number
  injection_stage?: number
  holding_stage?: number
  metering_stage?: number
  init_strategy?: InitStrategy
  phase?: TrialPhase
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
  headroom?: number
  ratio?: number
  margin?: number
  status?: string
  detail?: string
}

export interface MachineMoldSanityCheck {
  key: string
  label: string
  value: string
  limit: string
  status: 'ok' | 'warn' | 'risk' | string
}

export interface MachineMoldSanity {
  verdict?: 'ok' | 'marginal' | 'infeasible' | string
  checks?: MachineMoldSanityCheck[]
  axis_keys?: string[]
  axis_labels?: string[]
  axis_values?: string[]
  axis_limits?: string[]
  axis_statuses?: string[]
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
    level_label?: string
    min_margin?: number
    score?: number
    margins?: ThinkingStabilityMargin[]
    margin_keys?: string[]
    margin_headrooms?: number[]
    components?: string[]
    [key: string]: unknown
  }
  machine_mold_sanity?: MachineMoldSanity | null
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

export interface MoldMotionOutput {
  pressure_unit?: string
  clamping_force_ton?: number
  required_clamp_ton?: number
  estimated_cavity_pressure?: number
  clamp_status?: 'ok' | 'tight_headroom' | 'insufficient_machine_tonnage' | 'unverified_machine_cap' | string
  lp_protect_start_mm?: number
  hp_lock_start_mm?: number
  opening_end_mm?: number
  ejection_end_mm?: number
  dosing_time_est_s?: number
  cycle_time_s?: number
  warnings?: string[]
  [key: string]: unknown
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
  mold_motion?: MoldMotionOutput | null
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
