import type { Locale } from '../types/aicraft'

export type DefectCategory = 'filling' | 'appearance' | 'dimension' | 'demolding'

export interface DefectDefinition {
  code: string
  category: DefectCategory
  labels: Record<Locale, string>
  hot?: boolean
}

/**
 * All 26 canonical defect codes supported by AICraft /v1/optimize
 * localized into 6 global injection-molding languages:
 * EN, ZH, JA, DE, ES, VI.
 */
export const DEFECT_DEFINITIONS: DefectDefinition[] = [
  // Filling & Packing
  {
    code: 'SHORTSHOT',
    category: 'filling',
    hot: true,
    labels: {
      en: 'Short Shot',
      zh: '短射 / 缺胶',
      ja: 'ショートショット',
      de: 'Unterfüllung',
      es: 'Tiro corto',
      vi: 'Thiếu keo',
    },
  },
  {
    code: 'FLASH',
    category: 'filling',
    hot: true,
    labels: {
      en: 'Flash',
      zh: '飞边 / 毛刺',
      ja: 'バリ',
      de: 'Gratbildung',
      es: 'Rebaba',
      vi: 'Ba via / Tràn keo',
    },
  },
  {
    code: 'SHRINKAGE',
    category: 'filling',
    hot: true,
    labels: {
      en: 'Sink / Shrinkage',
      zh: '缩水 / 缩痕',
      ja: 'ヒケ',
      de: 'Einfallstelle',
      es: 'Rechupe',
      vi: 'Rút lõm / Co ngót',
    },
  },
  {
    code: 'AIRTRAP',
    category: 'filling',
    labels: {
      en: 'Air Trap',
      zh: '困气',
      ja: 'エアトラップ',
      de: 'Lufteinschluss',
      es: 'Aire atrapado',
      vi: 'Tắc khí / Bọt khí',
    },
  },
  {
    code: 'DELAYEDFLOW',
    category: 'filling',
    labels: {
      en: 'Hesitation Flow',
      zh: '滞流',
      ja: 'ためらい流動',
      de: 'Fließstockung',
      es: 'Flujo vacilante',
      vi: 'Chảy chậm / Ngưng dòng',
    },
  },
  {
    code: 'SCREWZERO',
    category: 'filling',
    labels: {
      en: 'Zero Cushion',
      zh: '螺杆打底',
      ja: 'クッションゼロ',
      de: 'Kein Massepolster',
      es: 'Cojín en cero',
      vi: 'Hết đệm nhựa',
    },
  },

  // Surface & Appearance
  {
    code: 'WELDLINE',
    category: 'appearance',
    hot: true,
    labels: {
      en: 'Weld Line',
      zh: '熔接痕',
      ja: 'ウェルドライン',
      de: 'Bindenaht',
      es: 'Línea de soldadura',
      vi: 'Đường hàn nhựa',
    },
  },
  {
    code: 'BURN',
    category: 'appearance',
    hot: true,
    labels: {
      en: 'Burn Mark',
      zh: '烧焦 / 困气焦痕',
      ja: '焼け',
      de: 'Brenner / Dieseleffekt',
      es: 'Quemadura',
      vi: 'Cháy khí / Cháy khét',
    },
  },
  {
    code: 'GASVEINS',
    category: 'appearance',
    labels: {
      en: 'Gas Streaks',
      zh: '气纹',
      ja: 'ガスヤケ / 気紋',
      de: 'Gasschlieren',
      es: 'Ráfagas de gas',
      vi: 'Vệt khí',
    },
  },
  {
    code: 'MATERIALFLOWER',
    category: 'appearance',
    hot: true,
    labels: {
      en: 'Silver Streaks / Splay',
      zh: '料花 / 银丝',
      ja: 'シルバーストリーク',
      de: 'Silberschlieren',
      es: 'Ráfagas plateadas',
      vi: 'Hoa bạc / Vệt bạc',
    },
  },
  {
    code: 'JETTING',
    category: 'appearance',
    labels: {
      en: 'Jetting',
      zh: '喷射纹 / 蛇纹',
      ja: 'ジェッティング',
      de: 'Freistrahlbildung',
      es: 'Chorro / Jetting',
      vi: 'Vệt phun tia',
    },
  },
  {
    code: 'GATEMARK',
    category: 'appearance',
    labels: {
      en: 'Gate Blush / Mark',
      zh: '浇口印 / 晕斑',
      ja: 'ゲートマーク',
      de: 'Angussmarkierung',
      es: 'Marca de compuerta',
      vi: 'Vết cổng nhựa',
    },
  },
  {
    code: 'SHADING',
    category: 'appearance',
    labels: {
      en: 'Gloss Difference',
      zh: '阴阳面 / 光泽不均',
      ja: '光沢ムラ',
      de: 'Glanzunterschied',
      es: 'Diferencia de brillo',
      vi: 'Lệch độ bóng',
    },
  },
  {
    code: 'WATERRIPPLE',
    category: 'appearance',
    labels: {
      en: 'Flow Marks / Water Ripple',
      zh: '水波纹 / 流痕',
      ja: 'フローマーク / 波紋',
      de: 'Fließmarkierungen',
      es: 'Marcas de flujo',
      vi: 'Vân sóng / Vệt dòng chảy',
    },
  },
  {
    code: 'ABERRATION',
    category: 'appearance',
    labels: {
      en: 'Color Variation',
      zh: '色差',
      ja: '色ムラ',
      de: 'Farbabweichung',
      es: 'Variación de color',
      vi: 'Lệch màu',
    },
  },
  {
    code: 'FIBERFLOATATION',
    category: 'appearance',
    labels: {
      en: 'Glass Fiber Exposure',
      zh: '浮纤',
      ja: 'ガラス繊維浮き',
      de: 'Glasfaserschlieren',
      es: 'Fibra expuesta',
      vi: 'Lộ sợi thủy tinh',
    },
  },

  // Dimension & Weight
  {
    code: 'WARPING',
    category: 'dimension',
    hot: true,
    labels: {
      en: 'Warpage',
      zh: '翘曲 / 变形',
      ja: '反り・変形',
      de: 'Verzug',
      es: 'Alabeo / Deformación',
      vi: 'Cong vênh',
    },
  },
  {
    code: 'OVERSIZE',
    category: 'dimension',
    labels: {
      en: 'Oversize',
      zh: '尺寸偏大',
      ja: '寸法過大',
      de: 'Übermaß',
      es: 'Sobredimensión',
      vi: 'Quá kích thước',
    },
  },
  {
    code: 'UNDERSIZE',
    category: 'dimension',
    labels: {
      en: 'Undersize',
      zh: '尺寸偏小',
      ja: '寸法過小',
      de: 'Untermaß',
      es: 'Subdimensión',
      vi: 'Thiếu kích thước',
    },
  },
  {
    code: 'HEAVYWEIGHT',
    category: 'dimension',
    labels: {
      en: 'Overweight',
      zh: '克重偏重',
      ja: '重量過多',
      de: 'Übergewicht',
      es: 'Sobrepeso',
      vi: 'Thừa trọng lượng',
    },
  },
  {
    code: 'LIGHTWEIGHT',
    category: 'dimension',
    labels: {
      en: 'Underweight',
      zh: '克重偏轻',
      ja: '重量不足',
      de: 'Untergewicht',
      es: 'Bajo peso',
      vi: 'Thiếu trọng lượng',
    },
  },

  // Demolding & Gate
  {
    code: 'HARDDEMOLDING',
    category: 'demolding',
    labels: {
      en: 'Hard Demolding',
      zh: '粘模 / 脱模困难',
      ja: '離型不良',
      de: 'Entformungsproblem',
      es: 'Desmoldeo difícil',
      vi: 'Kẹt khuôn / Khó đẩy',
    },
  },
  {
    code: 'TOPWHITE',
    category: 'demolding',
    labels: {
      en: 'Ejector Whitening',
      zh: '顶白 / 顶凸',
      ja: '突き出し白化',
      de: 'Auswerfer-Weißbruch',
      es: 'Blanqueo de botador',
      vi: 'Trắng chốt đẩy',
    },
  },
  {
    code: 'WIREDRAWING',
    category: 'demolding',
    labels: {
      en: 'Stringing / Drooling',
      zh: '拉丝',
      ja: '糸引き・鼻たれ',
      de: 'Fadenziehen',
      es: 'Hilos / Babeo',
      vi: 'Kéo tơ / Chảy nhựa',
    },
  },
  {
    code: 'GATEHEIGHT',
    category: 'demolding',
    labels: {
      en: 'High Gate Vestige',
      zh: '浇口过高',
      ja: 'ゲート残り過大',
      de: 'Angussüberstand',
      es: 'Compuerta alta',
      vi: 'Cuống cổng cao',
    },
  },
  {
    code: 'SOFTWATEROUTLET',
    category: 'demolding',
    labels: {
      en: 'Soft / Unfrozen Sprue',
      zh: '水口发软',
      ja: 'スプル固化不足',
      de: 'Weicher Anguss',
      es: 'Bebedero blando',
      vi: 'Cuống nhựa mềm',
    },
  },
]

export const DEFECT_BY_CODE: Record<string, DefectDefinition> = Object.fromEntries(
  DEFECT_DEFINITIONS.map((d) => [d.code, d]),
)

export function getDefectLabel(code: string, locale: Locale): string {
  const def = DEFECT_BY_CODE[code]
  if (!def) return code
  return def.labels[locale] || def.labels.en
}

export const DEFECT_CATEGORIES: { id: DefectCategory; labels: Record<Locale, string> }[] = [
  {
    id: 'filling',
    labels: {
      en: 'Filling & Cushion',
      zh: '充填与料垫',
      ja: '充填・クッション',
      de: 'Füllung & Polster',
      es: 'Llenado y Cojín',
      vi: 'Điền đầy & Đệm',
    },
  },
  {
    id: 'appearance',
    labels: {
      en: 'Surface & Cosmetic',
      zh: '表面外观',
      ja: '外観・表面',
      de: 'Oberfläche',
      es: 'Superficie',
      vi: 'Ngoại quan',
    },
  },
  {
    id: 'dimension',
    labels: {
      en: 'Dimension & Weight',
      zh: '尺寸与克重',
      ja: '寸法・重量',
      de: 'Maß & Gewicht',
      es: 'Dimensión y Peso',
      vi: 'Kích thước & KL',
    },
  },
  {
    id: 'demolding',
    labels: {
      en: 'Demolding & Gate',
      zh: '脱模与水口',
      ja: '離型・ゲート',
      de: 'Entformung',
      es: 'Desmoldeo',
      vi: 'Đẩy khuôn & Cổng',
    },
  },
]
