import type {
  EngineResponse,
  FieldMeasurements,
  KeyStatusInfo,
  MachineAsset,
  MoldAsset,
  OptimizationObjective,
  PolymerAsset,
  PressureUnit,
  QualityGuardrail,
  SelectedDefect,
  TrialPhase,
} from '../types/aicraft'

export const DEFAULT_API_BASE = 'https://aicraft4injection.com'

export function normalizeBaseUrl(raw: string): string {
  const trimmed = (raw || DEFAULT_API_BASE).trim().replace(/\/+$/, '')
  return trimmed || DEFAULT_API_BASE
}

export function isSameOriginAsApi(apiBaseUrl: string): boolean {
  if (typeof window === 'undefined') return false
  try {
    const target = new URL(normalizeBaseUrl(apiBaseUrl))
    return window.location.origin === target.origin
  } catch {
    return false
  }
}

export class ApiClientError extends Error {
  status: number
  code: string
  fields: string[]
  quotaRemaining?: number

  constructor(
    message: string,
    status: number,
    code = 'API_ERROR',
    fields: string[] = [],
    quotaRemaining?: number,
  ) {
    super(message)
    this.status = status
    this.code = code
    this.fields = fields
    this.quotaRemaining = quotaRemaining
  }
}

function cleanObject<T extends Record<string, unknown>>(obj: T): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined || v === null || v === '') continue
    if (typeof v === 'number' && Number.isNaN(v)) continue
    out[k] = v
  }
  return out
}

export function computeEffectiveShotWeight(mold: Partial<MoldAsset>): number | undefined {
  if (mold.target_shot_weight_g && mold.target_shot_weight_g > 0) {
    return Number(mold.target_shot_weight_g)
  }
  if (mold.single_cavity_part_weight_g && mold.single_cavity_part_weight_g > 0) {
    const cavities = Math.max(1, Number(mold.cavity_num || 1))
    const runner = Number(mold.runner_weight || 0)
    return Number((mold.single_cavity_part_weight_g * cavities + runner).toFixed(2))
  }
  return undefined
}

export function buildFirstShotPayload(params: {
  jobId: string
  machine: MachineAsset
  mold: MoldAsset
  polymer: PolymerAsset
  pressureUnit: PressureUnit
  phase?: TrialPhase
  maxCycleTimeS?: number
  qualityGuardrails?: QualityGuardrail[]
  overrides?: {
    product_ave_thickness?: number
    injector_screw_diameter_mm?: number
    target_shot_weight_g?: number
    product_max_length?: number
    machine_clamp_force_ton?: number
    actual_mould_temp?: number
  }
}): Record<string, unknown> {
  const {
    jobId,
    machine,
    mold,
    polymer,
    pressureUnit,
    phase = 'T1',
    maxCycleTimeS,
    qualityGuardrails,
    overrides = {},
  } = params

  const polymerBody = cleanObject({
    polymer_abbreviation: polymer.polymer_abbreviation,
    polymer_trademark: polymer.polymer_trademark,
    melt_density: polymer.melt_density,
    recommend_melt_temperature: polymer.recommend_melt_temperature,
    recommend_mold_temperature: polymer.recommend_mold_temperature,
    recommend_back_pressure: polymer.recommend_back_pressure,
    min_melt_temperature: polymer.min_melt_temperature,
    max_melt_temperature: polymer.max_melt_temperature,
    shrinkage_percent: polymer.shrinkage_percent,
    ejection_temperature: polymer.ejection_temperature,
    thermal_diffusivity: polymer.thermal_diffusivity,
    drying_temp_c: polymer.drying_temp_c,
    drying_time_h: polymer.drying_time_h,
    filler: polymer.filler,
    filler_percentage: polymer.filler_percentage,
    flame_retardant_ul94: polymer.flame_retardant_ul94,
    regrind_percent: polymer.regrind_percent,
    masterbatch_percent: polymer.masterbatch_percent,
  })

  const moldBody = cleanObject({
    mold_no: mold.mold_no,
    product_name: mold.product_name,
    product_ave_thickness: overrides.product_ave_thickness ?? mold.product_ave_thickness,
    product_max_thickness: mold.product_max_thickness,
    product_min_thickness: mold.product_min_thickness,
    single_cavity_part_weight_g: mold.single_cavity_part_weight_g,
    cavity_num: mold.cavity_num,
    runner_weight: mold.runner_weight,
    product_max_length: overrides.product_max_length ?? mold.product_max_length,
    runner_type: mold.runner_type,
    gate_thickness: mold.gate_thickness,
    projected_area_cm2: mold.projected_area_cm2,
    gate_type: mold.gate_type,
    gate_num: mold.gate_num,
    hot_runner_num: mold.hot_runner_num,
    hot_runner_zones: mold.hot_runner_zones,
    valve_num: mold.valve_num,
    valve_gate_mode: mold.valve_gate_mode,
    inject_cycle_require: mold.inject_cycle_require,
    product_length_mm: mold.product_length_mm,
    product_width_mm: mold.product_width_mm,
    product_height_mm: mold.product_height_mm,
    mold_structure: mold.mold_structure,
    mold_flow_balance: mold.mold_flow_balance,
    venting_condition: mold.venting_condition,
    appearance_grade: mold.appearance_grade,
    part_features: mold.part_features?.length ? mold.part_features : undefined,
    has_slider: mold.has_slider,
    has_lifter: mold.has_lifter,
    has_core_pull: mold.has_core_pull,
    mold_ejector_stroke_mm: mold.mold_ejector_stroke_mm,
  })

  const injectorBody = cleanObject({
    injector_screw_diameter_mm:
      overrides.injector_screw_diameter_mm ?? machine.injector_screw_diameter_mm,
    injector_max_injection_stroke_mm: machine.injector_max_injection_stroke_mm,
    machine_barrel_temperature_stage: machine.machine_barrel_temperature_stage ?? 5,
    injector_max_shot_volume_cm3: machine.injector_max_shot_volume_cm3,
    injector_max_injection_pressure: machine.injector_max_injection_pressure,
    injector_max_injection_velocity: machine.injector_max_injection_velocity,
    injector_max_screw_rotation_speed: machine.injector_max_screw_rotation_speed,
    machine_max_injection_stage: machine.machine_max_injection_stage,
    machine_max_holding_stage: machine.machine_max_holding_stage,
    machine_max_metering_stage: machine.machine_max_metering_stage,
  })

  const machineBody = cleanObject({
    machine_serial_no: machine.machine_serial_no,
    machine_trademark: machine.machine_trademark,
    machine_type: machine.machine_type,
    machine_clamp_force_ton: overrides.machine_clamp_force_ton ?? machine.machine_clamp_force_ton,
    power_method: machine.power_method,
    max_opening_stroke_mm: machine.max_opening_stroke_mm,
    max_closing_speed_mm_s: machine.max_closing_speed_mm_s,
    max_opening_speed_mm_s: machine.max_opening_speed_mm_s,
    max_ejection_stroke_mm: machine.max_ejection_stroke_mm,
    max_ejection_speed_mm_s: machine.max_ejection_speed_mm_s,
    max_ejection_force_kn: machine.max_ejection_force_kn,
    max_plasticizing_g_s: machine.max_plasticizing_g_s,
    pressure_unit: pressureUnit,
    velocity_unit: 'mm/s',
    position_unit: 'mm',
    injector: injectorBody,
  })

  const effectiveShot =
    overrides.target_shot_weight_g ?? computeEffectiveShotWeight(mold)

  return cleanObject({
    business_id: jobId.trim() || undefined,
    phase,
    trace: true,
    pressure_unit: pressureUnit,
    velocity_unit: 'mm/s',
    position_unit: 'mm',
    target_shot_weight_g: effectiveShot,
    actual_mould_temp: overrides.actual_mould_temp,
    max_cycle_time_s: maxCycleTimeS,
    quality_guardrails: qualityGuardrails?.length ? qualityGuardrails : undefined,
    polymer: polymerBody,
    mold: moldBody,
    machine: machineBody,
  })
}

export function extractCurrentFlatParams(response: EngineResponse): Record<string, number> {
  const out: Record<string, number> = {}
  const skip = new Set([
    'process_index_id',
    'status',
    'quota_remaining',
  ])
  if (response.data && typeof response.data === 'object') {
    for (const [k, v] of Object.entries(response.data)) {
      if (skip.has(k)) continue
      if (typeof v === 'number' && !Number.isNaN(v)) {
        out[k] = v
      }
    }
  }
  for (const p of response.parameters || []) {
    if (typeof p.value === 'number' && !Number.isNaN(p.value)) {
      out[p.key] = p.value
    }
  }
  return out
}

export function buildOptimizePayload(params: {
  jobId: string
  processNo?: string
  previousResponse?: EngineResponse | null
  useArchiveLink?: boolean
  defects: SelectedDefect[]
  optimizationObjective?: OptimizationObjective
  maxCycleTimeS?: number
  qualityGuardrails?: QualityGuardrail[]
  measurements?: FieldMeasurements
  machine: MachineAsset
  mold: MoldAsset
  polymer: PolymerAsset
  pressureUnit: PressureUnit
  phase?: TrialPhase
}): Record<string, unknown> {
  const {
    jobId,
    processNo,
    previousResponse,
    useArchiveLink,
    defects,
    optimizationObjective = 'defect_elimination',
    maxCycleTimeS,
    qualityGuardrails,
    measurements = {},
    machine,
    mold,
    polymer,
    pressureUnit,
    phase = 'T2',
  } = params

  const body: Record<string, unknown> = cleanObject({
    phase,
    trace: true,
    pressure_unit: pressureUnit,
    velocity_unit: 'mm/s',
    position_unit: 'mm',
    optimization_objective: optimizationObjective,
    max_cycle_time_s: maxCycleTimeS,
    quality_guardrails: qualityGuardrails?.length ? qualityGuardrails : undefined,
    defect_info: defects.map((d) =>
      cleanObject({
        desc: d.desc,
        level: d.level,
        position: d.position,
        feedback: d.feedback,
      }),
    ),
    actual_mould_temp: measurements.actual_mould_temp,
    actual_injection_peak_pressure: measurements.actual_injection_peak_pressure,
    actual_fast_injection_speed: measurements.actual_fast_injection_speed,
    min_buffer_position: measurements.min_buffer_position,
    actual_vp_position: measurements.actual_vp_position,
    actual_product_weight: measurements.actual_product_weight,
    target_shot_weight_g: computeEffectiveShotWeight(mold),
    polymer: cleanObject({
      polymer_abbreviation: polymer.polymer_abbreviation,
      polymer_trademark: polymer.polymer_trademark,
      melt_density: polymer.melt_density,
      recommend_mold_temperature: polymer.recommend_mold_temperature,
      shrinkage_percent: polymer.shrinkage_percent,
      flame_retardant_ul94: polymer.flame_retardant_ul94,
      regrind_percent: polymer.regrind_percent,
      masterbatch_percent: polymer.masterbatch_percent,
    }),
    mold: cleanObject({
      mold_no: mold.mold_no,
      product_ave_thickness: mold.product_ave_thickness,
      product_max_length: mold.product_max_length,
      cavity_num: mold.cavity_num,
      gate_thickness: mold.gate_thickness,
      runner_type: mold.runner_type,
      hot_runner_num: mold.hot_runner_num,
      hot_runner_zones: mold.hot_runner_zones,
      valve_num: mold.valve_num,
      valve_gate_mode: mold.valve_gate_mode,
      appearance_grade: mold.appearance_grade,
      part_features: mold.part_features?.length ? mold.part_features : undefined,
      mold_flow_balance: mold.mold_flow_balance,
      venting_condition: mold.venting_condition,
    }),
    machine: cleanObject({
      machine_clamp_force_ton: machine.machine_clamp_force_ton,
      pressure_unit: pressureUnit,
      injector: cleanObject({
        injector_screw_diameter_mm: machine.injector_screw_diameter_mm,
        injector_max_injection_pressure: machine.injector_max_injection_pressure,
        injector_max_injection_velocity: machine.injector_max_injection_velocity,
      }),
    }),
  })

  if (useArchiveLink && processNo) {
    body.process_no = processNo
  } else if (useArchiveLink && jobId.trim()) {
    body.business_id = jobId.trim()
  }

  // Always include complete current_params when available so even stateless / showcase
  // baselines optimize seamlessly without losing ML0 / MEL / VPTL.
  if (previousResponse) {
    const rawFlat = extractCurrentFlatParams(previousResponse)
    const derivedMotionRe = /^(CLAMP_TON|CYCLE_TIME|DOSING_TIME|CL_|OP_|EJ_|HR_|HR\d+|VG_)/
    const flat: Record<string, number> = {}
    for (const [k, v] of Object.entries(rawFlat)) {
      if (!derivedMotionRe.test(k)) {
        flat[k] = v
      }
    }
    if (Object.keys(flat).length > 0) {
      body.current_params = flat
    }
  }

  return body
}

async function parseErrorResponse(resp: Response): Promise<ApiClientError> {
  try {
    const data = await resp.json()
    const message =
      data?.message || data?.detail || data?.msg || `Request failed (HTTP ${resp.status})`
    const code = data?.code || `HTTP_${resp.status}`
    const fields = Array.isArray(data?.fields) ? data.fields : []
    const quotaRemaining =
      typeof data?.quota_remaining === 'number' ? data.quota_remaining : undefined
    return new ApiClientError(message, resp.status, code, fields, quotaRemaining)
  } catch {
    return new ApiClientError(`HTTP ${resp.status} ${resp.statusText}`, resp.status)
  }
}

export async function verifyApiKey(apiBaseUrl: string, apiKey: string): Promise<KeyStatusInfo> {
  const base = normalizeBaseUrl(apiBaseUrl)
  const resp = await fetch(`${base}/v1/me`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${apiKey.trim()}`,
    },
  })
  if (!resp.ok) {
    throw await parseErrorResponse(resp)
  }
  const data = await resp.json()
  return {
    valid: Boolean(data.valid),
    plan: String(data.plan || 'starter'),
    key_prefix: String(data.key_prefix || ''),
    email_masked: String(data.email_masked || ''),
    quota_limit: Number(data.quota_limit || 0),
    quota_used: Number(data.quota_used || 0),
    quota_remaining: Number(data.quota_remaining || 0),
    period_end: data.period_end ?? null,
    checkedAt: Date.now(),
  }
}

export async function callFirstShot(
  apiBaseUrl: string,
  apiKey: string,
  payload: Record<string, unknown>,
): Promise<EngineResponse> {
  const base = normalizeBaseUrl(apiBaseUrl)
  const resp = await fetch(`${base}/v1/first-shot`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey.trim()}`,
    },
    body: JSON.stringify(payload),
  })
  if (!resp.ok) {
    throw await parseErrorResponse(resp)
  }
  return (await resp.json()) as EngineResponse
}

export async function callOptimize(
  apiBaseUrl: string,
  apiKey: string,
  payload: Record<string, unknown>,
): Promise<EngineResponse> {
  const base = normalizeBaseUrl(apiBaseUrl)
  const resp = await fetch(`${base}/v1/optimize`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey.trim()}`,
    },
    body: JSON.stringify(payload),
  })
  if (!resp.ok) {
    throw await parseErrorResponse(resp)
  }
  return (await resp.json()) as EngineResponse
}

/**
 * Claims an instant 30-call free trial API key when hosted on the same origin
 * as aicraft4injection.com (or any deployment allowing /v1/demo/session + /v1/trial-key).
 */
export async function claimTrialKey(
  apiBaseUrl: string,
  email: string,
  lang: string,
  source = 'studio',
): Promise<{ api_key: string; quota_limit: number; quota_remaining: number; valid_days: number }> {
  const base = normalizeBaseUrl(apiBaseUrl)
  const sessResp = await fetch(`${base}/v1/demo/session`, { method: 'GET' })
  if (!sessResp.ok) {
    throw await parseErrorResponse(sessResp)
  }
  const sess = await sessResp.json()
  const token = String(sess?.token || '')
  if (!token) {
    throw new ApiClientError('Could not initialize trial session token.', 403, 'INVALID_SESSION_TOKEN')
  }

  const claimResp = await fetch(`${base}/v1/trial-key`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Demo-Token': token,
    },
    body: JSON.stringify({
      email: email.trim(),
      source: source || 'studio',
      lang,
      website: '',
    }),
  })
  if (!claimResp.ok) {
    throw await parseErrorResponse(claimResp)
  }
  const data = await claimResp.json()
  return {
    api_key: String(data.api_key),
    quota_limit: Number(data.quota_limit || 30),
    quota_remaining: Number(data.quota_remaining || 30),
    valid_days: Number(data.valid_days || 30),
  }
}

export function generateSnippets(
  apiBaseUrl: string,
  mode: 'first_shot' | 'optimize',
  payload: Record<string, unknown>,
  apiKey?: string,
) {
  const base = normalizeBaseUrl(apiBaseUrl)
  const endpoint = mode === 'first_shot' ? '/v1/first-shot' : '/v1/optimize'
  const maskedKey = apiKey ? `${apiKey.slice(0, 10)}...` : 'YOUR_API_KEY'
  const prettyJson = JSON.stringify(payload, null, 2)

  const curl = `curl -X POST "${base}${endpoint}" \\
  -H "Authorization: Bearer ${maskedKey}" \\
  -H "Content-Type: application/json" \\
  -d '${JSON.stringify(payload)}'`

  const python = `import httpx

response = httpx.post(
    "${base}${endpoint}",
    headers={"Authorization": "Bearer ${maskedKey}"},
    json=${prettyJson.replace(/\btrue\b/g, 'True').replace(/\bfalse\b/g, 'False').replace(/\bnull\b/g, 'None')},
    timeout=30,
)
response.raise_for_status()
result = response.json()
print(result["summary"])`

  const mcp = `{
  "mcpServers": {
    "aicraft-injection-process": {
      "url": "${base}/mcp",
      "headers": {
        "Authorization": "Bearer ${maskedKey}"
      }
    }
  }
}`

  return { json: prettyJson, curl, python, mcp, endpoint }
}
