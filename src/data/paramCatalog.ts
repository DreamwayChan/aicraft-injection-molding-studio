import type { Locale, ToleranceBands } from '../types/aicraft'

export interface ParamMeta {
  key: string
  labels: Record<Locale, string>
  group:
    | 'temperature'
    | 'hot_runner'
    | 'valve_gate'
    | 'injection'
    | 'holding'
    | 'metering'
    | 'position'
    | 'time'
    | 'decompression'
    | 'clamping'
    | 'closing'
    | 'opening'
    | 'ejection'
    | 'other'
  defaultUnit?: string
}

const STATIC_META: Record<string, ParamMeta> = {
  NT: {
    key: 'NT',
    group: 'temperature',
    defaultUnit: '°C',
    labels: { en: 'Nozzle Temp', zh: '喷嘴温度', ja: 'ノズル温度', de: 'Düsentemp.', es: 'Temp. boquilla', vi: 'Nhiệt đầu phun' },
  },
  mold_temp: {
    key: 'mold_temp',
    group: 'temperature',
    defaultUnit: '°C',
    labels: { en: 'Mold Temp', zh: '模具温度', ja: '金型温度', de: 'Werkzeugtemp.', es: 'Temp. molde', vi: 'Nhiệt độ khuôn' },
  },
  mold_temp_front: {
    key: 'mold_temp_front',
    group: 'temperature',
    defaultUnit: '°C',
    labels: { en: 'Front Mold Temp', zh: '前模温度', ja: '固定側金型温度', de: 'Temp. Düsenseite', es: 'Temp. molde fijo', vi: 'Nhiệt khuôn cái' },
  },
  mold_temp_back: {
    key: 'mold_temp_back',
    group: 'temperature',
    defaultUnit: '°C',
    labels: { en: 'Rear Mold Temp', zh: '后模温度', ja: '可動側金型温度', de: 'Temp. Auswerferseite', es: 'Temp. molde móvil', vi: 'Nhiệt khuôn đực' },
  },
  hot_runner_temperature: {
    key: 'hot_runner_temperature',
    group: 'temperature',
    defaultUnit: '°C',
    labels: { en: 'Hot Runner Temp', zh: '热流道温度', ja: 'ホットランナー温度', de: 'Heißkanaltemp.', es: 'Temp. colada caliente', vi: 'Nhiệt kênh nóng' },
  },
  MEL: {
    key: 'MEL',
    group: 'position',
    defaultUnit: 'mm',
    labels: { en: 'Metering End (Shot)', zh: '储料终点', ja: '計量完了位置', de: 'Dosierende', es: 'Fin dosificación', vi: 'Điểm cuối lấy keo' },
  },
  VPTL: {
    key: 'VPTL',
    group: 'position',
    defaultUnit: 'mm',
    labels: { en: 'V/P Switch Position', zh: 'V/P 切换位置', ja: 'V/P切替位置', de: 'V/P-Umschaltpunkt', es: 'Posición cambio V/P', vi: 'Điểm chuyển áp V/P' },
  },
  IT: {
    key: 'IT',
    group: 'time',
    defaultUnit: 's',
    labels: { en: 'Injection Time Limit', zh: '射胶时间上限', ja: '射出時間上限', de: 'Einspritzzeit-Limit', es: 'Límite tiempo iny.', vi: 'Giới hạn TG phun' },
  },
  ID: {
    key: 'ID',
    group: 'time',
    defaultUnit: 's',
    labels: { en: 'Injection Delay', zh: '射胶延迟', ja: '射出遅延', de: 'Einspritzverzög.', es: 'Retardo inyección', vi: 'Trễ phun' },
  },
  CT: {
    key: 'CT',
    group: 'time',
    defaultUnit: 's',
    labels: { en: 'Cooling Time', zh: '冷却时间', ja: '冷却時間', de: 'Kühlzeit', es: 'Tiempo enfriamiento', vi: 'Thời gian làm nguội' },
  },
  MD: {
    key: 'MD',
    group: 'time',
    defaultUnit: 's',
    labels: { en: 'Metering Delay', zh: '储料延迟', ja: '計量遅延', de: 'Dosierverzög.', es: 'Retardo dosificación', vi: 'Trễ lấy keo' },
  },
  VPTT: {
    key: 'VPTT',
    group: 'time',
    defaultUnit: 's',
    labels: { en: 'V/P Switch Time', zh: 'V/P 切换时间', ja: 'V/P切替時間', de: 'V/P-Umschaltzeit', es: 'Tiempo cambio V/P', vi: 'TG chuyển V/P' },
  },
  VPTP: {
    key: 'VPTP',
    group: 'injection',
    labels: { en: 'V/P Switch Pressure', zh: 'V/P 切换压力', ja: 'V/P切替圧力', de: 'V/P-Umschaltdruck', es: 'Presión cambio V/P', vi: 'Áp chuyển V/P' },
  },
  VPTV: {
    key: 'VPTV',
    group: 'injection',
    labels: { en: 'V/P Switch Velocity', zh: 'V/P 切换速度', ja: 'V/P切替速度', de: 'V/P-Umschaltgeschw.', es: 'Veloc. cambio V/P', vi: 'Tốc độ chuyển V/P' },
  },
  DPBM: {
    key: 'DPBM',
    group: 'decompression',
    labels: { en: 'Pre-Decomp Pressure', zh: '储前松退压力', ja: '計量前サックバック圧', de: 'Vor-Dekomp. Druck', es: 'Pres. pre-descomp.', vi: 'Áp hút ngược trước' },
  },
  DVBM: {
    key: 'DVBM',
    group: 'decompression',
    labels: { en: 'Pre-Decomp Velocity', zh: '储前松退速度', ja: '計量前サックバック速', de: 'Vor-Dekomp. Geschw.', es: 'Vel. pre-descomp.', vi: 'Tốc hút ngược trước' },
  },
  DDBM: {
    key: 'DDBM',
    group: 'decompression',
    defaultUnit: 'mm',
    labels: { en: 'Pre-Decomp Distance', zh: '储前松退距离', ja: '計量前サックバック量', de: 'Vor-Dekomp. Weg', es: 'Dist. pre-descomp.', vi: 'Hành trình hút trước' },
  },
  DTBM: {
    key: 'DTBM',
    group: 'decompression',
    defaultUnit: 's',
    labels: { en: 'Pre-Decomp Time', zh: '储前松退时间', ja: '計量前サックバック時間', de: 'Vor-Dekomp. Zeit', es: 'T. pre-descomp.', vi: 'TG hút ngược trước' },
  },
  DPAM: {
    key: 'DPAM',
    group: 'decompression',
    labels: { en: 'Post-Decomp Pressure', zh: '储后松退压力', ja: 'サックバック圧力', de: 'Dekomp.-Druck', es: 'Pres. descompresión', vi: 'Áp hút ngược sau' },
  },
  DVAM: {
    key: 'DVAM',
    group: 'decompression',
    labels: { en: 'Post-Decomp Velocity', zh: '储后松退速度', ja: 'サックバック速度', de: 'Dekomp.-Geschw.', es: 'Vel. descompresión', vi: 'Tốc hút ngược sau' },
  },
  DDAM: {
    key: 'DDAM',
    group: 'decompression',
    defaultUnit: 'mm',
    labels: { en: 'Suck-back Distance', zh: '储后松退距离', ja: 'サックバック量', de: 'Dekomp.-Weg', es: 'Dist. descompresión', vi: 'Hành trình hút ngược' },
  },
  DTAM: {
    key: 'DTAM',
    group: 'decompression',
    defaultUnit: 's',
    labels: { en: 'Post-Decomp Time', zh: '储后松退时间', ja: 'サックバック時間', de: 'Dekomp.-Zeit', es: 'T. descompresión', vi: 'TG hút ngược sau' },
  },
  CLAMP_TON: {
    key: 'CLAMP_TON',
    group: 'clamping',
    defaultUnit: 't',
    labels: { en: 'Clamp Force Setpoint', zh: '推荐锁模力', ja: '推奨型締力', de: 'Schließkraft-Soll', es: 'Fuerza de cierre', vi: 'Lực kẹp khuôn' },
  },
  CL_LP_POS: {
    key: 'CL_LP_POS',
    group: 'closing',
    defaultUnit: 'mm',
    labels: { en: 'LP Mold Protect Start', zh: '低压模保起点', ja: '低圧金型保護開始', de: 'WZ-Sicherung Start', es: 'Inicio prot. baja pres.', vi: 'Điểm bảo vệ khuôn LP' },
  },
  CL_HP_POS: {
    key: 'CL_HP_POS',
    group: 'closing',
    defaultUnit: 'mm',
    labels: { en: 'HP Clamp Switchover', zh: '高压锁模切换点', ja: '高圧型締切替位置', de: 'Hochdruck-Umschaltp.', es: 'Cambio cierre alta pres.', vi: 'Điểm khóa cao áp HP' },
  },
  OP_END_POS: {
    key: 'OP_END_POS',
    group: 'opening',
    defaultUnit: 'mm',
    labels: { en: 'Opening End Stroke', zh: '开模终止位置', ja: '型開完了位置', de: 'Öffnungshub Ende', es: 'Fin carrera apertura', vi: 'Điểm cuối mở khuôn' },
  },
  EJ_END_POS: {
    key: 'EJ_END_POS',
    group: 'ejection',
    defaultUnit: 'mm',
    labels: { en: 'Ejector End Stroke', zh: '顶针前进终点', ja: 'エジェクタ前進限', de: 'Auswerferhub Ende', es: 'Fin carrera expulsión', vi: 'Điểm cuối đẩy sản phẩm' },
  },
  DOSING_TIME: {
    key: 'DOSING_TIME',
    group: 'time',
    defaultUnit: 's',
    labels: { en: 'Est. Dosing Time', zh: '估算储料时间', ja: '推定計量時間', de: 'Gesch. Dosierzeit', es: 'Tiempo dosif. est.', vi: 'TG lấy keo dự kiến' },
  },
  CYCLE_TIME: {
    key: 'CYCLE_TIME',
    group: 'time',
    defaultUnit: 's',
    labels: { en: 'Est. Total Cycle Time', zh: '估算全周期时间', ja: '推定総サイクル時間', de: 'Gesamtzykluszeit', es: 'Ciclo total estimado', vi: 'Tổng chu kỳ dự kiến' },
  },
}

const PREFIX_LABELS: Record<string, { labels: Record<Locale, string>; group: ParamMeta['group'] }> = {
  BT: {
    group: 'temperature',
    labels: { en: 'Barrel Zone', zh: '料筒温区', ja: 'シリンダ温度', de: 'Zylinderzone', es: 'Zona cilindro', vi: 'Vùng nhiệt' },
  },
  IP: {
    group: 'injection',
    labels: { en: 'Inj. Pressure', zh: '射胶压力', ja: '射出圧力', de: 'Einspritzdruck', es: 'Presión iny.', vi: 'Áp suất phun' },
  },
  IV: {
    group: 'injection',
    labels: { en: 'Inj. Velocity', zh: '射胶速度', ja: '射出速度', de: 'Einspritzgeschw.', es: 'Velocidad iny.', vi: 'Tốc độ phun' },
  },
  IL: {
    group: 'injection',
    labels: { en: 'Inj. Stroke End', zh: '射胶位置', ja: '射出切替位置', de: 'Umschaltweg', es: 'Posición iny.', vi: 'Vị trí đoạn phun' },
  },
  PP: {
    group: 'holding',
    labels: { en: 'Hold Pressure', zh: '保压压力', ja: '保圧', de: 'Nachdruck', es: 'Presión mant.', vi: 'Áp suất giữ áp' },
  },
  PV: {
    group: 'holding',
    labels: { en: 'Hold Velocity', zh: '保压速度', ja: '保圧速度', de: 'Nachdruckgeschw.', es: 'Veloc. mant.', vi: 'Tốc độ giữ áp' },
  },
  PT: {
    group: 'holding',
    labels: { en: 'Hold Time', zh: '保压时间', ja: '保圧時間', de: 'Nachdruckzeit', es: 'Tiempo mant.', vi: 'TG giữ áp' },
  },
  MP: {
    group: 'metering',
    labels: { en: 'Metering Pressure', zh: '储料压力', ja: '計量圧力', de: 'Dosierdruck', es: 'Presión dosif.', vi: 'Áp suất lấy keo' },
  },
  MSR: {
    group: 'metering',
    labels: { en: 'Screw RPM', zh: '螺杆转速', ja: 'スクリュー回転', de: 'Schneckendrehzahl', es: 'RPM husillo', vi: 'Tốc độ quay vít' },
  },
  MBP: {
    group: 'metering',
    labels: { en: 'Back Pressure', zh: '背压', ja: '背圧', de: 'Staudruck', es: 'Contrapresión', vi: 'Áp suất ngược' },
  },
  ML: {
    group: 'metering',
    labels: { en: 'Metering Pos.', zh: '储料位置', ja: '計量位置', de: 'Dosierweg', es: 'Pos. dosificación', vi: 'Vị trí lấy keo' },
  },
  CL_P: {
    group: 'closing',
    labels: { en: 'Close Pressure', zh: '合模压力', ja: '型閉圧力', de: 'Schließdruck', es: 'Pres. cierre', vi: 'Áp đóng khuôn' },
  },
  CL_V: {
    group: 'closing',
    labels: { en: 'Close Speed', zh: '合模速度', ja: '型閉速度', de: 'Schließgeschw.', es: 'Vel. cierre', vi: 'Tốc đóng khuôn' },
  },
  CL_L: {
    group: 'closing',
    labels: { en: 'Close Position', zh: '合模位置', ja: '型閉位置', de: 'Schließweg', es: 'Pos. cierre', vi: 'Vị trí đóng khuôn' },
  },
  OP_P: {
    group: 'opening',
    labels: { en: 'Open Pressure', zh: '开模压力', ja: '型開圧力', de: 'Öffnungsdruck', es: 'Pres. apertura', vi: 'Áp mở khuôn' },
  },
  OP_V: {
    group: 'opening',
    labels: { en: 'Open Speed', zh: '开模速度', ja: '型開速度', de: 'Öffnungsgeschw.', es: 'Vel. apertura', vi: 'Tốc mở khuôn' },
  },
  OP_L: {
    group: 'opening',
    labels: { en: 'Open Position', zh: '开模位置', ja: '型開位置', de: 'Öffnungsweg', es: 'Pos. apertura', vi: 'Vị trí mở khuôn' },
  },
  EJ_P: {
    group: 'ejection',
    labels: { en: 'Eject Pressure', zh: '顶出压力', ja: '突出し圧力', de: 'Auswerferdruck', es: 'Pres. expulsión', vi: 'Áp đẩy' },
  },
  EJ_V: {
    group: 'ejection',
    labels: { en: 'Eject Speed', zh: '顶出速度', ja: '突出し速度', de: 'Auswerfergeschw.', es: 'Vel. expulsión', vi: 'Tốc đẩy' },
  },
  EJ_L: {
    group: 'ejection',
    labels: { en: 'Eject Position', zh: '顶出位置', ja: '突出し位置', de: 'Auswerferweg', es: 'Pos. expulsión', vi: 'Vị trí đẩy' },
  },
  HR_M: {
    group: 'hot_runner',
    labels: { en: 'Manifold Zone', zh: '分流板温区', ja: 'マニホールド', de: 'Verteilerzone', es: 'Zona colector', vi: 'Vùng chia kênh nóng' },
  },
  HR: {
    group: 'hot_runner',
    labels: { en: 'Hot Runner Drop', zh: '热咀温区', ja: 'ホットノズル', de: 'Heißkanaldüse', es: 'Boquilla caliente', vi: 'Đầu phun kênh nóng' },
  },
  VG_OPEN: {
    group: 'valve_gate',
    labels: { en: 'Valve Open Pos.', zh: '针阀开启位置', ja: 'バルブ開位置', de: 'Nadelöffnung', es: 'Apertura válvula', vi: 'Vị trí mở kim van' },
  },
  VG_CLOSE: {
    group: 'valve_gate',
    labels: { en: 'Valve Close Delay', zh: '针阀关闭延时', ja: 'バルブ閉遅延', de: 'Nadelschließverz.', es: 'Cierre válvula', vi: 'Trễ đóng kim van' },
  },
}

const ONE_INDEXED_PREFIXES = new Set(['BT', 'HR_M', 'HR', 'VG_OPEN', 'VG_CLOSE'])

export function getParamLabel(key: string, locale: Locale, fallbackName?: string): string {
  if (STATIC_META[key]) {
    return STATIC_META[key].labels[locale] || STATIC_META[key].labels.en
  }
  const match = key.match(/^([A-Z_]+?)(\d+)$/)
  if (match) {
    const [, prefix, idx] = match
    const meta = PREFIX_LABELS[prefix]
    if (meta) {
      const base = meta.labels[locale] || meta.labels.en
      if (ONE_INDEXED_PREFIXES.has(prefix)) {
        return `${base} ${idx}`
      }
      const stageNum = Number(idx) + 1
      if (locale === 'zh') return `${base} ${stageNum}段`
      if (locale === 'ja') return `${base} ${stageNum}段`
      return `${base} S${stageNum}`
    }
  }
  return fallbackName || key
}

export function normalizeUnitDisplay(unit: string): string {
  if (unit === 'C') return '°C'
  return unit
}

export const PARAM_GROUPS_ORDER: { id: string; labels: Record<Locale, string> }[] = [
  {
    id: 'temperature',
    labels: { en: 'Thermal Profile', zh: '温度设定', ja: '温度設定', de: 'Temperaturprofil', es: 'Perfil Térmico', vi: 'Nhiệt độ' },
  },
  {
    id: 'hot_runner',
    labels: { en: 'Hot Runner Zones', zh: '热流道多温区', ja: 'ホットランナー各ゾーン', de: 'Heißkanalzonen', es: 'Zonas Colada Caliente', vi: 'Vùng Nhiệt Kênh Nóng' },
  },
  {
    id: 'valve_gate',
    labels: { en: 'Sequential Valve Gates', zh: '顺序针阀时序', ja: 'バルブゲート開閉', de: 'Nadelverschluss-Folge', es: 'Secuencia Válvulas', vi: 'Trình Tự Kim Van' },
  },
  {
    id: 'injection',
    labels: { en: 'Injection Stages', zh: '多段射胶', ja: '多段射出', de: 'Einspritzstufen', es: 'Etapas Inyección', vi: 'Các đoạn phun' },
  },
  {
    id: 'holding',
    labels: { en: 'Packing / Holding', zh: '多段保压', ja: '多段保圧', de: 'Nachdruckstufen', es: 'Compactación', vi: 'Giữ áp (Packing)' },
  },
  {
    id: 'position',
    labels: { en: 'Stroke & V/P', zh: '计量与切换', ja: '計量・V/P切替', de: 'Dosierweg & V/P', es: 'Carrera y V/P', vi: 'Hành trình & V/P' },
  },
  {
    id: 'time',
    labels: { en: 'Cycle & Timers', zh: '时间与冷却', ja: '時間・冷却', de: 'Zeiten & Kühlung', es: 'Tiempos y Ciclo', vi: 'Thời gian & Nguội' },
  },
  {
    id: 'metering',
    labels: { en: 'Plasticizing / Metering', zh: '储料与背压', ja: '計量・背圧', de: 'Dosieren & Staudruck', es: 'Dosificación', vi: 'Lấy keo & Áp ngược' },
  },
  {
    id: 'decompression',
    labels: { en: 'Suck-Back / Decomp', zh: '松退设定', ja: 'サックバック', de: 'Dekompression', es: 'Descompresión', vi: 'Hút ngược' },
  },
  {
    id: 'clamping',
    labels: { en: 'Clamping Force', zh: '锁模吨位', ja: '型締力設定', de: 'Schließkraft', es: 'Fuerza de Cierre', vi: 'Lực kẹp khuôn' },
  },
  {
    id: 'closing',
    labels: { en: 'Mold Closing & LP Protect', zh: '合模与低压保护', ja: '型閉・低圧金型保護', de: 'Werkzeugschließen & Schutz', es: 'Cierre y Prot. Molde', vi: 'Đóng khuôn & Bảo vệ LP' },
  },
  {
    id: 'opening',
    labels: { en: 'Mold Opening Stages', zh: '多段开模', ja: '多段型開', de: 'Werkzeugöffnen', es: 'Etapas Apertura', vi: 'Các đoạn mở khuôn' },
  },
  {
    id: 'ejection',
    labels: { en: 'Ejection Stages', zh: '多段顶出脱模', ja: 'エジェクタ突出し', de: 'Auswerferstufen', es: 'Etapas Expulsión', vi: 'Các đoạn đẩy SP' },
  },
]

export function classifyParamGroup(key: string, apiGroup?: string): string {
  if (STATIC_META[key]) return STATIC_META[key].group
  const match = key.match(/^([A-Z_]+?)\d+$/)
  if (match && PREFIX_LABELS[match[1]]) {
    return PREFIX_LABELS[match[1]].group
  }
  if (apiGroup && PARAM_GROUPS_ORDER.some((g) => g.id === apiGroup)) return apiGroup
  return 'other'
}

export function formatParamTolerance(key: string, tol?: ToleranceBands | null): string | null {
  if (!tol) return null
  if (key === 'NT' || /^BT\d+$/.test(key)) {
    return `±${tol.barrel_temp_tol_c}°C`
  }
  if (key === 'hot_runner_temperature' || /^HR(_M)?\d+$/.test(key)) {
    return `±${tol.hot_runner_temp_tol_c}°C`
  }
  if (key.startsWith('mold_temp')) {
    return `±${tol.mold_temp_tol_c}°C`
  }
  if (/^(IP|PP|MP|MBP)\d+$/.test(key) || key === 'VPTP' || key === 'DPBM' || key === 'DPAM') {
    return `±${tol.pressure_tol}`
  }
  if (/^(IV|PV)\d+$/.test(key) || key === 'VPTV' || key === 'DVBM' || key === 'DVAM') {
    return `±${tol.velocity_tol_mm_s}`
  }
  if (key === 'MEL' || key === 'VPTL' || /^(IL|ML|VG_OPEN)\d+$/.test(key)) {
    return `±${tol.vp_cushion_tol_mm}`
  }
  if (/^(PT|VG_CLOSE)\d+$/.test(key)) {
    return `±${tol.hold_time_tol_s}s`
  }
  if (key === 'CT' || key === 'CYCLE_TIME') {
    return `±${tol.cool_cycle_tol_s}s`
  }
  if (key === 'CLAMP_TON') {
    return `±${tol.clamp_force_tol_pct}%`
  }
  return null
}
