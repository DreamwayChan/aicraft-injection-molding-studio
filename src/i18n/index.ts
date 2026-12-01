import { computed, ref } from 'vue'
import type { Locale } from '../types/aicraft'

const STORAGE_KEY = 'aicraft_studio_locale'

function detectInitialLocale(): Locale {
  if (typeof window !== 'undefined') {
    const q = new URLSearchParams(window.location.search).get('lang')
    if (q === 'en' || q === 'zh') return q
  }
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === 'en' || saved === 'zh') return saved
  } catch {
    // ignore storage restriction
  }
  return 'en'
}

export const currentLocale = ref<Locale>(detectInitialLocale())

export function setLocale(loc: Locale) {
  currentLocale.value = loc
  try {
    localStorage.setItem(STORAGE_KEY, loc)
  } catch {
    // ignore
  }
}

const MESSAGES = {
  en: {
    brandSubtitle: 'INJECTION PROCESS HMI',
    navWorkbench: 'Workbench',
    navVault: 'Asset Vault',
    navHistory: 'Run History',
    navApi: 'API & Key',
    statusConnected: 'API Ready',
    statusDemo: 'Showcase Mode',
    statusExpired: 'Quota Empty',
    statusInvalid: 'Key Error',
    configureKey: 'API Key',
    quotaLeft: 'calls left',
    step1: 'Asset & Shot',
    step2: 'First-Shot',
    step3: 'Defect Loop',
    // Workbench left panel
    jobIdLabel: 'Job / Trial ID',
    jobIdHint: 'Links first-shot & optimize rounds on server archive',
    assetsSection: 'Molding Setup',
    machineLabel: 'Machine',
    moldLabel: 'Mold & Part',
    polymerLabel: 'Material',
    manageAssets: 'Edit Vault',
    quickParams: 'Quick Overrides (This Run)',
    wallThickness: 'Avg Wall (mm)',
    screwDiameter: 'Screw Ø (mm)',
    totalShotWeight: 'Total Shot Weight (g)',
    shotWeightCalculated: 'Auto from cavities + runner',
    shotWeightMissingWarn:
      'No shot weight supplied: screw strokes (MEL / VPTL / IL) will use midpoint estimates instead of physical stroke.',
    flowLength: 'Flow Length (mm)',
    clampForce: 'Clamp (Ton)',
    runFirstShot: 'Compute First-Shot',
    runningCalc: 'Computing Physics...',
    runFirstShotHint: 'Uses 1 API credit · Physical screw stroke & safe 93% fill',
    // Defect tuning panel
    defectSection: 'Observed Defects (Closed-Loop Tuning)',
    defectSub: 'Select defects from the trial part to generate corrective deltas',
    severityMild: 'Mild',
    severityModerate: 'Moderate',
    severitySevere: 'Severe',
    severityCritical: 'Critical',
    measurementsToggle: 'Actual Machine Readings (Optional · +Accuracy)',
    mActualMoldTemp: 'Actual Mold Temp (°C)',
    mPeakPressure: 'Peak Inj. Pressure',
    mFastSpeed: 'Actual Peak Speed (mm/s)',
    mCushion: 'Min Cushion (mm)',
    mVpPos: 'Actual V/P Pos (mm)',
    mPartWeight: 'Actual Part Weight (g)',
    runOptimize: 'Run Defect Optimization',
    runOptimizeHint: 'Uses 1 API credit · Loads previous round via Job ID',
    selectDefectFirst: 'Select at least 1 defect above',
    // Workbench right panel
    showcaseBannerTitle: 'Interactive Showcase — Pre-Computed Engine Data',
    showcaseBannerBody:
      'Switch between 3 real industrial molds below or inspect the T1 → T2 defect optimization diff. Claim a free 30-call API key to run calculations for your own molds.',
    tryOwnMoldCta: 'Unlock 30 Free Calls',
    switchDemoCase: 'Demo Presets:',
    demoT1Btn: 'T1 First-Shot',
    demoT2Btn: 'T2 Defect Diff',
    screwSchematicTitle: 'Screw Stroke & Cushion Map',
    physicalModeBadge: 'PHYSICAL STROKE',
    midpointModeBadge: 'MIDPOINT FALLBACK',
    barrelThermalTitle: 'Barrel & Mold Thermal Profile',
    stepChartTitle: 'Multi-Stage Injection & Packing Profile',
    injectionDomain: 'FILLING (STROKE: MEL → V/P)',
    packingDomain: 'PACKING & COOLING (TIME)',
    paramMatrixTitle: 'Machine Setup Parameters',
    changedOnly: 'Changed Only',
    allParams: 'All Parameters',
    thinkingTitle: 'Explainable Physics & Rule Whitebox',
    stabilityHeadroom: 'Process Window Headroom',
    reasoningSteps: 'Calculation & Rule Trace',
    paramRationale: 'Per-Parameter Engineering Rationale',
    printSheet: 'Print Setup Sheet',
    exportApiCode: 'API Code',
    adoptNextRound: 'Adopt as Next Baseline',
    adoptedToast: 'Adopted current settings for next tuning round',
    // Vault view
    vaultTitle: 'Local Asset Vault',
    vaultSubtitle: 'Stored 100% locally in your browser (IndexedDB). Only algorithm-critical fields—zero ERP bloat.',
    tabMachines: 'Machines',
    tabMolds: 'Molds & Parts',
    tabPolymers: 'Materials',
    addNew: 'New',
    exportWorkspace: 'Export JSON',
    importWorkspace: 'Import JSON',
    resetPresets: 'Restore Defaults',
    coreFieldsTitle: 'Core Physics Fields',
    advancedFieldsTitle: 'Advanced Overrides (Optional)',
    useInWorkbench: 'Use in Cockpit',
    duplicate: 'Duplicate',
    save: 'Save',
    cancel: 'Cancel',
    delete: 'Delete',
    presetBadge: 'PRESET',
    // History view
    historyTitle: 'Trial Run History',
    historySubtitle: 'Every T1 first-shot and T2/T3 defect optimization saved locally for instant recall & comparison.',
    noHistory: 'No live runs saved yet. Run a First-Shot or Defect Optimization in the Workbench.',
    loadIntoCockpit: 'Open in Cockpit',
    roundTag: 'Round',
    // API Key Modal & API View
    keyModalTitle: 'Connect AICraft Process API',
    keyModalSubtitle: 'Your API key stays strictly in local browser storage and talks directly to the AICraft endpoint.',
    tabHaveKey: 'Use API Key',
    tabClaimFree: 'Claim 30 Free Calls',
    apiKeyLabel: 'Bearer API Key',
    apiKeyPlaceholder: 'sk_live_... or sk_...',
    apiBaseLabel: 'API Endpoint URL',
    verifyAndSave: 'Verify & Save Key',
    verifying: 'Verifying...',
    clearKey: 'Disconnect Key',
    claimEmailLabel: 'Work or Developer Email',
    claimEmailPlaceholder: 'engineer@company.com',
    claimBtn: 'Get 30 Free API Calls (No Card)',
    claiming: 'Issuing Key...',
    claimExternalNote:
      'Running self-hosted or locally? Claim your instant 30-call key on aicraft4injection.com, then paste it in the "Use API Key" tab.',
    openPricingPage: 'Open Free Trial Page',
    upgradeBannerTitle: 'Need 1,000 Monthly Calls?',
    upgradeBannerBody:
      'Subscribe for $19/month with the same email—your existing trial API key upgrades automatically without reconfiguration.',
    upgradeBtn: 'Upgrade to Starter ($19/mo)',
    copySuccess: 'Copied!',
    copyBtn: 'Copy',
    // Print Sheet
    sheetHeaderTitle: 'INJECTION MOLDING PROCESS SETUP SHEET',
    sheetGeneratedBy: 'Generated by AICraft Studio (Physics & Fuzzy Rule Engine)',
    // Misc
    unitsPressure: 'Pressure Unit',
    methodLabel: 'Strategy',
    confidenceLabel: 'Confidence',
    summaryLabel: 'Engine Summary',
    processNoLabel: 'Archive ID',
  },
  zh: {
    brandSubtitle: '注塑智能工艺工作台',
    navWorkbench: '调机驾驶舱',
    navVault: '基础数据库',
    navHistory: '试模履历',
    navApi: 'API 与密钥',
    statusConnected: 'API 已连接',
    statusDemo: '交互演示模式',
    statusExpired: '额度已耗尽',
    statusInvalid: '密钥异常',
    configureKey: '配置 Key',
    quotaLeft: '次剩余',
    step1: '选资产/射重',
    step2: '首模推荐',
    step3: '缺陷闭环调优',
    // Workbench left panel
    jobIdLabel: '试模作业号 (Job ID)',
    jobIdHint: '用于云端存档首模与多轮缺陷续调关联',
    assetsSection: '机 / 模 / 料配置',
    machineLabel: '注塑机台',
    moldLabel: '模具与制品',
    polymerLabel: '工程材料',
    manageAssets: '管理资产库',
    quickParams: '本次试模核心参数',
    wallThickness: '平均壁厚 (mm)',
    screwDiameter: '螺杆直径 Ø (mm)',
    totalShotWeight: '总射重含流道 (g)',
    shotWeightCalculated: '按 单重×腔数+流道 自动换算',
    shotWeightMissingWarn:
      '未提供射重：计量终点 MEL / VPTL / 分段位置将回退至中点估算，强烈建议填写总射重以启用物理行程计算。',
    flowLength: '流程长度 (mm)',
    clampForce: '锁模力 (吨)',
    runFirstShot: '计算物理首模工艺',
    runningCalc: '物理模型计算中...',
    runFirstShotHint: '消耗 1 次额度 · 93% 安全首模充填 + 物理螺杆行程',
    // Defect tuning panel
    defectSection: '现场缺陷闭环调优',
    defectSub: '点选试模观察到的产品缺陷，引擎基于模糊规则与安全护栏给出调机增量',
    severityMild: '轻微',
    severityModerate: '中等',
    severitySevere: '严重',
    severityCritical: '非常严重',
    measurementsToggle: '机台实际观测值（选填 · 显著提升精度）',
    mActualMoldTemp: '实测模温 (°C)',
    mPeakPressure: '实测峰值射压',
    mFastSpeed: '实测最快射速 (mm/s)',
    mCushion: '最小料垫 (mm)',
    mVpPos: '实际 V/P 位置 (mm)',
    mPartWeight: '实测产品重量 (g)',
    runOptimize: '执行缺陷智能调优',
    runOptimizeHint: '消耗 1 次额度 · 自动延续当前作业工艺参数',
    selectDefectFirst: '请先在上方点选至少 1 项缺陷',
    // Workbench right panel
    showcaseBannerTitle: '交互演示模式 — 已预载真实引擎计算结果',
    showcaseBannerBody:
      '无需配置即可先体验 3 套典型工业模具的首模工艺单与 T1→T2 缺陷调优对比。免费领取 30 次试用 API Key 后，即可计算你自己的模具。',
    tryOwnMoldCta: '免费领 30 次试用 Key',
    switchDemoCase: '示范案例：',
    demoT1Btn: 'T1 首模结果',
    demoT2Btn: 'T2 缺陷调优 Diff',
    screwSchematicTitle: '螺杆计量与多段行程示意图',
    physicalModeBadge: '物理行程计算',
    midpointModeBadge: '中点估算模式',
    barrelThermalTitle: '料筒各区与模具温度梯度',
    stepChartTitle: '射胶 / 保压多段工艺台阶曲线',
    injectionDomain: '射胶充填段（按螺杆行程 MEL → V/P）',
    packingDomain: '保压与冷却段（按时间）',
    paramMatrixTitle: '机台成型工艺参数矩阵',
    changedOnly: '仅看变动项',
    allParams: '全部参数',
    thinkingTitle: '物理推理白盒 & 安全余量',
    stabilityHeadroom: '工艺窗口安全余量',
    reasoningSteps: '算法推导与规则链',
    paramRationale: '逐项参数工程依据',
    printSheet: '打印 A4 工艺卡',
    exportApiCode: '查看 API 代码',
    adoptNextRound: '采纳为下轮基准',
    adoptedToast: '已将当前工艺设为下一轮调优基准',
    // Vault view
    vaultTitle: '本地基础数据库',
    vaultSubtitle: '100% 存储在你的浏览器本地（IndexedDB），绝不上传私有模具台账；只保留算法真正用到的核心字段。',
    tabMachines: '机台库',
    tabMolds: '模具与制品',
    tabPolymers: '材料物性库',
    addNew: '新建',
    exportWorkspace: '导出 JSON 备份',
    importWorkspace: '导入 JSON',
    resetPresets: '恢复预置数据',
    coreFieldsTitle: '核心算法字段',
    advancedFieldsTitle: '进阶物理精调（可选）',
    useInWorkbench: '载入驾驶舱',
    duplicate: '复制一份',
    save: '保存',
    cancel: '取消',
    delete: '删除',
    presetBadge: '预置',
    // History view
    historyTitle: '试模调机履历',
    historySubtitle: '每次 T1 首模计算与 T2/T3 缺陷迭代均自动保存在本地，随时回溯对比或重新打印工艺卡。',
    noHistory: '暂无真实试模记录。在「调机驾驶舱」完成首模或调优计算后会自动归档于此。',
    loadIntoCockpit: '载入驾驶舱查看',
    roundTag: '轮次',
    // API Key Modal & API View
    keyModalTitle: '连接 AICraft 注塑算法 API',
    keyModalSubtitle: 'API Key 仅保存在本地浏览器，请求直接发往 AICraft 引擎网关，不经任何第三方中转。',
    tabHaveKey: '填入已有 Key',
    tabClaimFree: '免费领 30 次 Key',
    apiKeyLabel: 'Bearer API Key',
    apiKeyPlaceholder: 'sk_live_... 或 sk_...',
    apiBaseLabel: 'API 网关地址',
    verifyAndSave: '免扣费验证并保存',
    verifying: '验证连接中...',
    clearKey: '断开并清除 Key',
    claimEmailLabel: '工作或个人邮箱',
    claimEmailPlaceholder: 'engineer@company.com',
    claimBtn: '立即免费领取 30 次 API Key（免信用卡）',
    claiming: '正在签发 Key...',
    claimExternalNote:
      '当前为本地或独立部署运行：请前往 aicraft4injection.com 10 秒免费领取 30 次试用 Key，复制后回到左侧「填入已有 Key」即可立即生效。',
    openPricingPage: '前往官网免费领 Key',
    upgradeBannerTitle: '试用顺手？升级月度正式版',
    upgradeBannerBody:
      '使用同一邮箱订阅 $19/月（1,000 次调用），你当前的试用 API Key 将自动无缝升级，无需重新配置。',
    upgradeBtn: '升级 Starter ($19/月)',
    copySuccess: '已复制！',
    copyBtn: '复制',
    // Print Sheet
    sheetHeaderTitle: '注塑成型标准工艺设定单 (PROCESS SETUP SHEET)',
    sheetGeneratedBy: '由 AICraft Studio 物理与模糊规则引擎生成',
    // Misc
    unitsPressure: '压力单位',
    methodLabel: '算法策略',
    confidenceLabel: '置信度',
    summaryLabel: '引擎摘要',
    processNoLabel: '归档编号',
  },
} as const

export type MessageKey = keyof typeof MESSAGES.en

export function useI18n() {
  const locale = computed(() => currentLocale.value)
  function t(key: MessageKey): string {
    return MESSAGES[currentLocale.value][key] ?? MESSAGES.en[key] ?? key
  }
  return { locale, t, setLocale }
}
