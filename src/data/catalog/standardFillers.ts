import type { Locale } from '../../types/aicraft'

export interface StandardFillerSpec {
  code: string
  typicalMaxPct: number
  labels: Record<Locale, string>
}

export const STANDARD_FILLERS: StandardFillerSpec[] = [
  {
    code: 'none',
    typicalMaxPct: 0,
    labels: {
      en: 'Unfilled (Neat Resin)',
      zh: '无填充（纯树脂）',
      ja: '非強化（ナチュラル）',
      de: 'Unverstärkt (Reinharz)',
      es: 'Sin carga (Resina pura)',
      vi: 'Không độn (Nhựa nguyên sinh)',
    },
  },
  {
    code: 'gf_short',
    typicalMaxPct: 60,
    labels: {
      en: 'Short Glass Fiber (GF)',
      zh: '短切玻璃纤维 (GF)',
      ja: 'ガラス繊維 (GF)',
      de: 'Kurzglasfaser (GF)',
      es: 'Fibra de vidrio corta (GF)',
      vi: 'Sợi thủy tinh ngắn (GF)',
    },
  },
  {
    code: 'gf_long',
    typicalMaxPct: 60,
    labels: {
      en: 'Long Glass Fiber (LGF)',
      zh: '长玻璃纤维 (LGF)',
      ja: '長繊維ガラス (LGF)',
      de: 'Langglasfaser (LGF)',
      es: 'Fibra de vidrio larga (LGF)',
      vi: 'Sợi thủy tinh dài (LGF)',
    },
  },
  {
    code: 'cf_short',
    typicalMaxPct: 45,
    labels: {
      en: 'Carbon Fiber (CF)',
      zh: '碳纤维增强 (CF)',
      ja: '炭素繊維 (CF)',
      de: 'Kohlenstofffaser (CF)',
      es: 'Fibra de carbono (CF)',
      vi: 'Sợi carbon (CF)',
    },
  },
  {
    code: 'cf_long',
    typicalMaxPct: 50,
    labels: {
      en: 'Long Carbon Fiber (LCF)',
      zh: '长碳纤维 (LCF)',
      ja: '長繊維カーボン (LCF)',
      de: 'Langkohlenstofffaser (LCF)',
      es: 'Fibra de carbono larga (LCF)',
      vi: 'Sợi carbon dài (LCF)',
    },
  },
  {
    code: 'glass_beads',
    typicalMaxPct: 40,
    labels: {
      en: 'Glass Beads / Spheres (GB)',
      zh: '玻璃微珠 (GB)',
      ja: 'ガラスビーズ (GB)',
      de: 'Glaskugeln (GK)',
      es: 'Microesferas de vidrio (GB)',
      vi: 'Hạt cầu thủy tinh (GB)',
    },
  },
  {
    code: 'talc',
    typicalMaxPct: 40,
    labels: {
      en: 'Talc Mineral (TD)',
      zh: '滑石粉填充 (Talc)',
      ja: 'タルク (TD)',
      de: 'Talkum (TD)',
      es: 'Talco mineral (TD)',
      vi: 'Bột Talc khoáng',
    },
  },
  {
    code: 'caco3',
    typicalMaxPct: 40,
    labels: {
      en: 'Calcium Carbonate (CaCO₃)',
      zh: '碳酸钙填充 (CaCO₃)',
      ja: '炭酸カルシウム (CaCO₃)',
      de: 'Calciumcarbonat (CaCO₃)',
      es: 'Carbonato de calcio (CaCO₃)',
      vi: 'Canxi cacbonat (CaCO₃)',
    },
  },
  {
    code: 'mineral',
    typicalMaxPct: 50,
    labels: {
      en: 'Mixed Mineral (MD)',
      zh: '复合矿物填充 (MD)',
      ja: 'ミネラル強化 (MD)',
      de: 'Mineralgefüllt (MD)',
      es: 'Carga mineral mixta (MD)',
      vi: 'Khoáng tổng hợp (MD)',
    },
  },
  {
    code: 'gf_mineral',
    typicalMaxPct: 65,
    labels: {
      en: 'Glass + Mineral Hybrid (GF+MD)',
      zh: '玻纤+矿物复合低翘曲 (GF+MD)',
      ja: 'ガラス＋ミネラル複合 (GF+MD)',
      de: 'Glasfaser + Mineral (GF+MD)',
      es: 'Híbrido fibra + mineral (GF+MD)',
      vi: 'Sợi thủy tinh + Khoáng (GF+MD)',
    },
  },
  {
    code: 'mica',
    typicalMaxPct: 40,
    labels: {
      en: 'Mica Flake',
      zh: '云母粉填充 (Mica)',
      ja: 'マイカ (雲母)',
      de: 'Glimmer (Mica)',
      es: 'Mica laminar',
      vi: 'Khoáng Mica',
    },
  },
  {
    code: 'wollastonite',
    typicalMaxPct: 40,
    labels: {
      en: 'Wollastonite',
      zh: '硅灰石针状矿物',
      ja: 'ウォラストナイト',
      de: 'Wollastonit',
      es: 'Wollastonita',
      vi: 'Khoáng Wollastonite',
    },
  },
  {
    code: 'ptfe',
    typicalMaxPct: 25,
    labels: {
      en: 'PTFE Low-Friction Lubricant',
      zh: 'PTFE 铁氟龙耐磨自润滑',
      ja: 'PTFE 摺動グレード',
      de: 'PTFE-Gleitmodifikation',
      es: 'Lubricante PTFE baja fricción',
      vi: 'Phụ gia trượt PTFE',
    },
  },
  {
    code: 'mos2',
    typicalMaxPct: 5,
    labels: {
      en: 'Molybdenum Disulfide (MoS₂)',
      zh: '二硫化钼耐磨 (MoS₂)',
      ja: '二硫化モリブデン (MoS₂)',
      de: 'Molybdändisulfid (MoS₂)',
      es: 'Disulfuro de molibdeno (MoS₂)',
      vi: 'Molypden disulfua (MoS₂)',
    },
  },
  {
    code: 'silicone',
    typicalMaxPct: 5,
    labels: {
      en: 'Silicone Internal Lubricant',
      zh: '硅酮耐磨内润滑',
      ja: 'シリコーン摺動添加',
      de: 'Silikon-Gleitadditiv',
      es: 'Lubricante interno silicona',
      vi: 'Silicone bôi trơn nội',
    },
  },
  {
    code: 'aramid',
    typicalMaxPct: 20,
    labels: {
      en: 'Aramid Fiber (Wear-Resistant)',
      zh: '芳纶纤维耐磨增强',
      ja: 'アラミド繊維強化',
      de: 'Aramidfaser',
      es: 'Fibra de aramida',
      vi: 'Sợi Aramid chống mài mòn',
    },
  },
  {
    code: 'stainless_fiber',
    typicalMaxPct: 15,
    labels: {
      en: 'Stainless Steel Fiber (EMI)',
      zh: '不锈钢纤维电磁屏蔽 (EMI)',
      ja: 'ステンレス繊維 (EMI遮蔽)',
      de: 'Edelstahlfaser (EMI)',
      es: 'Fibra acero inoxidable (EMI)',
      vi: 'Sợi thép không gỉ (EMI)',
    },
  },
  {
    code: 'cnt',
    typicalMaxPct: 8,
    labels: {
      en: 'Carbon Nanotube (CNT / ESD)',
      zh: '碳纳米管防静电 (CNT/ESD)',
      ja: 'カーボンナノチューブ (ESD)',
      de: 'Kohlenstoffnanoröhren (ESD)',
      es: 'Nanotubos de carbono (ESD)',
      vi: 'Ống nano carbon (ESD)',
    },
  },
  {
    code: 'carbon_black',
    typicalMaxPct: 20,
    labels: {
      en: 'Conductive Carbon Black',
      zh: '导电炭黑填充',
      ja: '導電性カーボンブラック',
      de: 'Leitruß (Carbon Black)',
      es: 'Negro de humo conductivo',
      vi: 'Muội than dẫn điện',
    },
  },
  {
    code: 'baso4',
    typicalMaxPct: 65,
    labels: {
      en: 'Barium Sulfate (BaSO₄ High-Gravity)',
      zh: '硫酸钡高比重/隔音填充 (BaSO₄)',
      ja: '硫酸バリウム高比重 (BaSO₄)',
      de: 'Bariumsulfat (BaSO₄)',
      es: 'Sulfato de bario (BaSO₄)',
      vi: 'Bari sunfat tỷ trọng cao (BaSO₄)',
    },
  },
  {
    code: 'tio2',
    typicalMaxPct: 25,
    labels: {
      en: 'Titanium Dioxide (TiO₂ High-Reflectance)',
      zh: '二氧化钛高反射照明级 (TiO₂)',
      ja: '酸化チタン高反射 (TiO₂)',
      de: 'Titandioxid (TiO₂)',
      es: 'Dióxido de titanio (TiO₂)',
      vi: 'Titan dioxit phản xạ cao (TiO₂)',
    },
  },
  {
    code: 'ceramic_bn',
    typicalMaxPct: 55,
    labels: {
      en: 'Thermal Conductive Ceramic (BN/Al₂O₃)',
      zh: '导热氮化硼/氧化铝陶瓷填充',
      ja: '熱伝導セラミック (BN/Al₂O₃)',
      de: 'Wärmeleitkeramik (BN/Al₂O₃)',
      es: 'Cerámica conductora térmica',
      vi: 'Gốm dẫn nhiệt (BN/Al₂O₃)',
    },
  },
  {
    code: 'elastomer_impact',
    typicalMaxPct: 25,
    labels: {
      en: 'Elastomer Impact Modifier (Toughened)',
      zh: '弹性体增韧改性 (EPDM/POE)',
      ja: 'エラストマー耐衝撃改質',
      de: 'Elastomer-Schlagzähmodifiziert',
      es: 'Modificador de impacto elastómero',
      vi: 'Chất tăng dai đàn hồi (POE/EPDM)',
    },
  },
  {
    code: 'wood_natural',
    typicalMaxPct: 40,
    labels: {
      en: 'Natural / Plant Fiber',
      zh: '天然植物/木粉纤维增强',
      ja: 'セルロース・天然繊維',
      de: 'Natur- / Holzfaser',
      es: 'Fibra natural / vegetal',
      vi: 'Sợi tự nhiên / bột gỗ',
    },
  },
]

export function getFillerLabel(code: string | undefined, locale: Locale): string {
  if (!code || code === 'none') {
    return STANDARD_FILLERS[0].labels[locale] || STANDARD_FILLERS[0].labels.en
  }
  const hit = STANDARD_FILLERS.find((f) => f.code === code)
  if (!hit) return code
  return hit.labels[locale] || hit.labels.en
}
