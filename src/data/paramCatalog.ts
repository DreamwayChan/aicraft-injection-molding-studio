export interface ParamMeta {
  key: string
  en: string
  zh: string
  group: 'temperature' | 'injection' | 'holding' | 'metering' | 'position' | 'time' | 'decompression' | 'other'
  defaultUnit?: string
}

const STATIC_META: Record<string, ParamMeta> = {
  NT: { key: 'NT', en: 'Nozzle Temp', zh: '喷嘴温度', group: 'temperature', defaultUnit: '°C' },
  mold_temp: { key: 'mold_temp', en: 'Mold Temp', zh: '模具温度', group: 'temperature', defaultUnit: '°C' },
  mold_temp_front: { key: 'mold_temp_front', en: 'Front Mold Temp', zh: '前模温度', group: 'temperature', defaultUnit: '°C' },
  mold_temp_back: { key: 'mold_temp_back', en: 'Rear Mold Temp', zh: '后模温度', group: 'temperature', defaultUnit: '°C' },
  hot_runner_temperature: { key: 'hot_runner_temperature', en: 'Hot Runner Temp', zh: '热流道温度', group: 'temperature', defaultUnit: '°C' },
  MEL: { key: 'MEL', en: 'Metering End (Shot)', zh: '储料终点', group: 'position', defaultUnit: 'mm' },
  VPTL: { key: 'VPTL', en: 'V/P Switch Position', zh: 'V/P 切换位置', group: 'position', defaultUnit: 'mm' },
  IT: { key: 'IT', en: 'Injection Time Limit', zh: '射胶时间上限', group: 'time', defaultUnit: 's' },
  ID: { key: 'ID', en: 'Injection Delay', zh: '射胶延迟', group: 'time', defaultUnit: 's' },
  CT: { key: 'CT', en: 'Cooling Time', zh: '冷却时间', group: 'time', defaultUnit: 's' },
  MD: { key: 'MD', en: 'Metering Delay', zh: '储料延迟', group: 'time', defaultUnit: 's' },
  VPTT: { key: 'VPTT', en: 'V/P Switch Time', zh: 'V/P 切换时间', group: 'time', defaultUnit: 's' },
  VPTP: { key: 'VPTP', en: 'V/P Switch Pressure', zh: 'V/P 切换压力', group: 'injection' },
  VPTV: { key: 'VPTV', en: 'V/P Switch Velocity', zh: 'V/P 切换速度', group: 'injection' },
  DPBM: { key: 'DPBM', en: 'Pre-Decomp Pressure', zh: '储前松退压力', group: 'decompression' },
  DVBM: { key: 'DVBM', en: 'Pre-Decomp Velocity', zh: '储前松退速度', group: 'decompression' },
  DDBM: { key: 'DDBM', en: 'Pre-Decomp Distance', zh: '储前松退距离', group: 'decompression', defaultUnit: 'mm' },
  DTBM: { key: 'DTBM', en: 'Pre-Decomp Time', zh: '储前松退时间', group: 'decompression', defaultUnit: 's' },
  DPAM: { key: 'DPAM', en: 'Post-Decomp Pressure', zh: '储后松退压力', group: 'decompression' },
  DVAM: { key: 'DVAM', en: 'Post-Decomp Velocity', zh: '储后松退速度', group: 'decompression' },
  DDAM: { key: 'DDAM', en: 'Suck-back Distance', zh: '储后松退距离', group: 'decompression', defaultUnit: 'mm' },
  DTAM: { key: 'DTAM', en: 'Post-Decomp Time', zh: '储后松退时间', group: 'decompression', defaultUnit: 's' },
}

const PREFIX_LABELS: Record<string, { en: string; zh: string; group: ParamMeta['group'] }> = {
  BT: { en: 'Barrel Zone', zh: '料筒温区', group: 'temperature' },
  IP: { en: 'Inj. Pressure', zh: '射胶压力', group: 'injection' },
  IV: { en: 'Inj. Velocity', zh: '射胶速度', group: 'injection' },
  IL: { en: 'Inj. Stroke End', zh: '射胶位置', group: 'injection' },
  PP: { en: 'Hold Pressure', zh: '保压压力', group: 'holding' },
  PV: { en: 'Hold Velocity', zh: '保压速度', group: 'holding' },
  PT: { en: 'Hold Time', zh: '保压时间', group: 'holding' },
  MP: { en: 'Metering Pressure', zh: '储料压力', group: 'metering' },
  MSR: { en: 'Screw RPM', zh: '螺杆转速', group: 'metering' },
  MBP: { en: 'Back Pressure', zh: '背压', group: 'metering' },
  ML: { en: 'Metering Pos.', zh: '储料位置', group: 'metering' },
}

export function getParamLabel(key: string, locale: 'en' | 'zh', fallbackName?: string): string {
  if (STATIC_META[key]) {
    return locale === 'zh' ? STATIC_META[key].zh : STATIC_META[key].en
  }
  const match = key.match(/^([A-Z]+)(\d+)$/)
  if (match) {
    const [, prefix, idx] = match
    const meta = PREFIX_LABELS[prefix]
    if (meta) {
      if (prefix === 'BT') {
        return locale === 'zh' ? `${meta.zh} ${idx}` : `${meta.en} ${idx}`
      }
      const stageNum = Number(idx) + 1
      return locale === 'zh' ? `${meta.zh} ${stageNum}段` : `${meta.en} S${stageNum}`
    }
  }
  return fallbackName || key
}

export function normalizeUnitDisplay(unit: string): string {
  if (unit === 'C') return '°C'
  return unit
}

export const PARAM_GROUPS_ORDER: { id: string; en: string; zh: string }[] = [
  { id: 'temperature', en: 'Thermal Profile', zh: '温度设定' },
  { id: 'injection', en: 'Injection Stages', zh: '多段射胶' },
  { id: 'holding', en: 'Packing / Holding', zh: '多段保压' },
  { id: 'position', en: 'Stroke & V/P', zh: '计量与切换' },
  { id: 'time', en: 'Cycle & Timers', zh: '时间与冷却' },
  { id: 'metering', en: 'Plasticizing / Metering', zh: '储料与背压' },
  { id: 'decompression', en: 'Suck-Back / Decomp', zh: '松退设定' },
]

export function classifyParamGroup(key: string, apiGroup?: string): string {
  if (STATIC_META[key]) return STATIC_META[key].group
  const match = key.match(/^([A-Z]+)\d+$/)
  if (match && PREFIX_LABELS[match[1]]) {
    return PREFIX_LABELS[match[1]].group
  }
  if (apiGroup && PARAM_GROUPS_ORDER.some((g) => g.id === apiGroup)) return apiGroup
  return 'other'
}
