export type DefectCategory = 'filling' | 'appearance' | 'dimension' | 'demolding'

export interface DefectDefinition {
  code: string
  category: DefectCategory
  en: string
  zh: string
  hintEn: string
  hintZh: string
  hot?: boolean
}

/**
 * All 25 canonical defect codes supported by AICraft /v1/optimize
 * (kept in exact sync with agent-api-starter/app/contract.py::DEFECT_CODES).
 */
export const DEFECT_DEFINITIONS: DefectDefinition[] = [
  // Filling & Packing
  {
    code: 'SHORTSHOT',
    category: 'filling',
    en: 'Short Shot',
    zh: '短射 / 缺胶',
    hintEn: 'Incomplete cavity fill',
    hintZh: '型腔未充满',
    hot: true,
  },
  {
    code: 'FLASH',
    category: 'filling',
    en: 'Flash',
    zh: '飞边 / 毛刺',
    hintEn: 'Melt leaks at parting line',
    hintZh: '分型面或顶针溢料',
    hot: true,
  },
  {
    code: 'SHRINKAGE',
    category: 'filling',
    en: 'Sink / Shrinkage',
    zh: '缩水 / 缩痕',
    hintEn: 'Surface depression over thick ribs',
    hintZh: '厚壁/筋位表面凹陷',
    hot: true,
  },
  {
    code: 'AIRTRAP',
    category: 'filling',
    en: 'Air Trap',
    zh: '困气',
    hintEn: 'Entrapped gas at end-of-fill',
    hintZh: '末端气体无法排出',
  },
  {
    code: 'DELAYEDFLOW',
    category: 'filling',
    en: 'Hesitation / Delayed Flow',
    zh: '滞流',
    hintEn: 'Flow stalls in thin sections',
    hintZh: '薄壁处熔体停滞',
  },
  {
    code: 'SCREWZERO',
    category: 'filling',
    en: 'Zero Cushion',
    zh: '螺杆打底',
    hintEn: 'Screw bottoms out (no cushion)',
    hintZh: '料垫为零，保压失效',
  },

  // Surface & Appearance
  {
    code: 'WELDLINE',
    category: 'appearance',
    en: 'Weld Line',
    zh: '熔接痕',
    hintEn: 'Visible knit line where fronts meet',
    hintZh: '两股料流汇合缝明显',
    hot: true,
  },
  {
    code: 'BURN',
    category: 'appearance',
    en: 'Burn Mark',
    zh: '烧焦 / 困气焦痕',
    hintEn: 'Diesel effect or thermal charring',
    hintZh: '末端或浇口焦黑发黄',
    hot: true,
  },
  {
    code: 'GASVEINS',
    category: 'appearance',
    en: 'Gas Streaks',
    zh: '气纹',
    hintEn: 'Silvery gas flow streaks',
    hintZh: '表面银色气体流纹',
  },
  {
    code: 'MATERIALFLOWER',
    category: 'appearance',
    en: 'Silver Streaks / Splay',
    zh: '料花 / 银丝',
    hintEn: 'Moisture or shear degradation splay',
    hintZh: '水汽或剪切降解银丝',
    hot: true,
  },
  {
    code: 'JETTING',
    category: 'appearance',
    en: 'Jetting',
    zh: '喷射纹 / 蛇纹',
    hintEn: 'Snake-like melt jet from gate',
    hintZh: '浇口高速喷射蛇形纹',
  },
  {
    code: 'GATEMARK',
    category: 'appearance',
    en: 'Gate Blush / Mark',
    zh: '浇口印 / 晕斑',
    hintEn: 'Cloudy halo around gate area',
    hintZh: '浇口附近雾斑或发白',
  },
  {
    code: 'SHADING',
    category: 'appearance',
    en: 'Gloss Difference',
    zh: '阴阳面 / 光泽不均',
    hintEn: 'Uneven surface sheen',
    hintZh: '制品表面光泽度不一致',
  },
  {
    code: 'ABERRATION',
    category: 'appearance',
    en: 'Color Variation',
    zh: '色差',
    hintEn: 'Color shift or uneven mixing',
    hintZh: '颜色偏差或混色不均',
  },
  {
    code: 'FIBERFLOATATION',
    category: 'appearance',
    en: 'Glass Fiber Exposure',
    zh: '浮纤',
    hintEn: 'Exposed glass fibers on surface',
    hintZh: '增强材料玻纤外露发白',
  },

  // Dimension & Weight
  {
    code: 'WARPING',
    category: 'dimension',
    en: 'Warpage',
    zh: '翘曲 / 变形',
    hintEn: 'Out-of-flatness or twist',
    hintZh: '产品弯曲扭曲变形',
    hot: true,
  },
  {
    code: 'OVERSIZE',
    category: 'dimension',
    en: 'Oversize',
    zh: '尺寸偏大',
    hintEn: 'Key dimension above upper tolerance',
    hintZh: '关键尺寸超上公差',
  },
  {
    code: 'UNDERSIZE',
    category: 'dimension',
    en: 'Undersize',
    zh: '尺寸偏小',
    hintEn: 'Key dimension below lower tolerance',
    hintZh: '关键尺寸超下公差',
  },
  {
    code: 'HEAVYWEIGHT',
    category: 'dimension',
    en: 'Overweight',
    zh: '克重偏重',
    hintEn: 'Part weight above spec',
    hintZh: '产品单重高于标准',
  },
  {
    code: 'LIGHTWEIGHT',
    category: 'dimension',
    en: 'Underweight',
    zh: '克重偏轻',
    hintEn: 'Part weight below spec',
    hintZh: '产品单重低于标准',
  },

  // Demolding & Gate
  {
    code: 'HARDDEMOLDING',
    category: 'demolding',
    en: 'Sticking / Hard Demold',
    zh: '粘模 / 脱模困难',
    hintEn: 'Part sticks in cavity or core',
    hintZh: '顶出阻力大或粘前/后模',
  },
  {
    code: 'TOPWHITE',
    category: 'demolding',
    en: 'Ejector Stress Whitening',
    zh: '顶白 / 顶凸',
    hintEn: 'White marks at ejector pin sites',
    hintZh: '顶针位置应力发白',
  },
  {
    code: 'WIREDRAWING',
    category: 'demolding',
    en: 'Stringing / Drooling',
    zh: '拉丝',
    hintEn: 'Melt string at nozzle or sprue',
    hintZh: '喷嘴或浇口拉出胶丝',
  },
  {
    code: 'GATEHEIGHT',
    category: 'demolding',
    en: 'High Gate Vestige',
    zh: '浇口过高',
    hintEn: 'Excessive gate stub after break',
    hintZh: '点浇口/潜伏浇口残留高',
  },
  {
    code: 'SOFTWATEROUTLET',
    category: 'demolding',
    en: 'Soft / Unfrozen Sprue',
    zh: '水口发软',
    hintEn: 'Runner not solidified at mold open',
    hintZh: '开模时流道未完全冷却',
  },
]

export const DEFECT_BY_CODE: Record<string, DefectDefinition> = Object.fromEntries(
  DEFECT_DEFINITIONS.map((d) => [d.code, d]),
)

export const DEFECT_CATEGORIES: { id: DefectCategory; en: string; zh: string }[] = [
  { id: 'filling', en: 'Filling & Cushion', zh: '充填与料垫' },
  { id: 'appearance', en: 'Surface & Cosmetic', zh: '表面外观' },
  { id: 'dimension', en: 'Dimension & Weight', zh: '尺寸与克重' },
  { id: 'demolding', en: 'Demolding & Gate', zh: '脱模与水口' },
]
