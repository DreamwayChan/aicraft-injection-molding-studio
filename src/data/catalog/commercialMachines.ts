import type { MachineAsset, PowerMethod } from '../../types/aicraft'

export interface CommercialMachineSpec {
  id: string
  brand: string
  series: string
  model: string
  clamp_ton: number
  power_method: PowerMethod
  screw_mm: number
  max_shot_cm3: number
  max_inj_stroke_mm: number
  max_inj_pressure_mpa: number
  max_inj_velocity_mm_s: number
  max_screw_rpm: number
  barrel_zones: number
  max_plasticizing_g_s: number
  max_opening_stroke_mm: number
  max_closing_speed_mm_s: number
  max_opening_speed_mm_s: number
  max_ejection_stroke_mm: number
  max_ejection_speed_mm_s: number
  max_ejection_force_kn: number
}

type MachineTuple = [
  brand: string,
  series: string,
  model: string,
  clampTon: number,
  drive: PowerMethod,
  screwMm: number,
  shotCm3: number,
  injStrokeMm: number,
  injPresMpa: number,
  injVelMmS: number,
  screwRpm: number,
  zones: number,
  plastGS: number,
  openStrokeMm: number,
  closeSpeedMmS: number,
  openSpeedMmS: number,
  ejStrokeMm: number,
  ejSpeedMmS: number,
  ejForceKn: number,
]

const RAW_MACHINES: MachineTuple[] = [
  // 1. Haitian (12 models: Mars III Servo-Hydraulic & Zhafir Venus III All-Electric)
  ['Haitian', 'Mars III', 'MA600III/130', 60, 'hydraulic', 28, 74, 120, 212, 125, 240, 4, 8.5, 300, 220, 220, 80, 130, 24],
  ['Haitian', 'Mars III', 'MA900III/260', 90, 'hydraulic', 34, 136, 150, 200, 125, 220, 4, 14.2, 340, 220, 220, 100, 130, 33],
  ['Haitian', 'Mars III', 'MA1200III/370', 120, 'hydraulic', 36, 173, 170, 210, 130, 220, 5, 17.5, 380, 220, 220, 120, 135, 33],
  ['Haitian', 'Mars III', 'MA1600III/540', 160, 'hydraulic', 42, 249, 180, 205, 135, 215, 5, 23.8, 440, 230, 230, 140, 140, 49],
  ['Haitian', 'Mars III', 'MA2000III/800', 200, 'hydraulic', 46, 349, 210, 198, 130, 200, 5, 29.5, 500, 220, 220, 150, 135, 58],
  ['Haitian', 'Mars III', 'MA2500III/1000', 250, 'hydraulic', 52, 467, 220, 192, 125, 190, 5, 38.0, 560, 210, 210, 160, 130, 68],
  ['Haitian', 'Mars III', 'MA3200III/1700', 320, 'hydraulic', 60, 735, 260, 188, 120, 175, 5, 52.0, 650, 200, 200, 180, 125, 86],
  ['Haitian', 'Mars III', 'MA3800III/2250', 380, 'hydraulic', 65, 962, 290, 185, 118, 165, 5, 64.0, 710, 195, 195, 200, 120, 98],
  ['Haitian', 'Mars III', 'MA4700III/2950', 470, 'hydraulic', 75, 1369, 310, 178, 115, 150, 5, 82.0, 800, 190, 190, 220, 115, 115],
  ['Haitian', 'Jupiter III', 'JU6500III/4300', 650, 'hydraulic', 85, 2099, 370, 172, 110, 135, 6, 108.0, 1050, 185, 185, 250, 110, 150],
  ['Haitian', 'Jupiter III', 'JU10000III/8400', 1000, 'hydraulic', 105, 3810, 440, 168, 105, 115, 6, 155.0, 1350, 175, 175, 300, 105, 215],
  ['Haitian (Zhafir)', 'Venus III', 'VE1600III/430', 160, 'electric', 38, 204, 180, 220, 250, 300, 5, 25.0, 430, 280, 280, 130, 180, 44],

  // 2. FANUC ROBOSHOT All-Electric (8 models)
  ['FANUC', 'ROBOSHOT α-SiB', 'α-S30iB', 30, 'electric', 20, 25, 80, 250, 300, 400, 4, 4.2, 230, 300, 300, 60, 200, 15],
  ['FANUC', 'ROBOSHOT α-SiB', 'α-S50iB', 50, 'electric', 26, 53, 100, 240, 300, 350, 4, 8.8, 275, 300, 300, 70, 200, 20],
  ['FANUC', 'ROBOSHOT α-SiB', 'α-S100iB', 100, 'electric', 32, 112, 140, 230, 300, 320, 5, 15.6, 350, 320, 320, 100, 200, 32],
  ['FANUC', 'ROBOSHOT α-SiB', 'α-S130iB', 130, 'electric', 36, 153, 150, 225, 300, 300, 5, 19.8, 380, 320, 320, 100, 200, 35],
  ['FANUC', 'ROBOSHOT α-SiB', 'α-S150iB', 150, 'electric', 40, 201, 160, 220, 280, 280, 5, 24.5, 410, 300, 300, 120, 180, 42],
  ['FANUC', 'ROBOSHOT α-SiB', 'α-S220iB', 220, 'electric', 48, 362, 200, 210, 250, 250, 5, 36.0, 520, 280, 280, 150, 180, 54],
  ['FANUC', 'ROBOSHOT α-SiB', 'α-S300iB', 300, 'electric', 56, 566, 230, 200, 220, 220, 5, 49.0, 620, 260, 260, 160, 160, 68],
  ['FANUC', 'ROBOSHOT α-SiB', 'α-S450iB', 450, 'electric', 68, 980, 270, 195, 200, 200, 6, 72.0, 780, 240, 240, 200, 150, 98],

  // 3. ENGEL (9 models: victory tie-bar-less, e-mac / e-motion electric, duo)
  ['ENGEL', 'victory', 'VC 200/50', 50, 'hydraulic', 25, 59, 120, 220, 160, 280, 4, 7.8, 380, 240, 240, 100, 150, 26],
  ['ENGEL', 'victory', 'VC 330/80', 80, 'hydraulic', 30, 106, 150, 215, 165, 260, 4, 12.5, 450, 240, 240, 100, 150, 35],
  ['ENGEL', 'victory', 'VC 500/120', 120, 'hydraulic', 35, 154, 160, 210, 170, 240, 5, 17.8, 520, 250, 250, 130, 150, 48],
  ['ENGEL', 'e-mac', 'e-mac 440/160', 160, 'electric', 40, 226, 180, 220, 220, 280, 5, 25.5, 450, 280, 280, 150, 180, 52],
  ['ENGEL', 'e-motion', 'EM 740/220', 220, 'electric', 45, 318, 200, 220, 260, 260, 5, 34.0, 520, 300, 300, 150, 180, 65],
  ['ENGEL', 'victory', 'VC 1050/280', 280, 'hydraulic', 50, 412, 210, 200, 180, 210, 5, 41.0, 650, 230, 230, 180, 145, 76],
  ['ENGEL', 'victory', 'VC 1800/400', 400, 'hydraulic', 60, 678, 240, 195, 165, 185, 5, 58.0, 800, 220, 220, 200, 140, 95],
  ['ENGEL', 'duo', 'duo 3550/700', 700, 'hydraulic', 85, 2042, 360, 185, 150, 145, 6, 112.0, 1150, 200, 200, 260, 130, 160],
  ['ENGEL', 'duo', 'duo 8050/1300', 1300, 'hydraulic', 115, 4985, 480, 178, 135, 115, 6, 185.0, 1550, 180, 180, 320, 120, 250],

  // 4. Sumitomo (SHI) Demag (9 models)
  ['Sumitomo Demag', 'SE-EV-A', 'SE50EV-A', 50, 'electric', 25, 54, 110, 240, 300, 350, 4, 8.2, 265, 300, 300, 70, 200, 20],
  ['Sumitomo Demag', 'SE-EV-A', 'SE75EV-A', 75, 'electric', 28, 74, 120, 235, 300, 320, 4, 11.4, 310, 300, 300, 80, 200, 25],
  ['Sumitomo Demag', 'SE-EV-A', 'SE100EV-A', 100, 'electric', 32, 113, 140, 230, 300, 300, 5, 16.0, 350, 300, 300, 100, 200, 30],
  ['Sumitomo Demag', 'SE-EV-A', 'SE130EV-A', 130, 'electric', 36, 163, 160, 225, 280, 280, 5, 20.5, 390, 290, 290, 100, 180, 35],
  ['Sumitomo Demag', 'SE-EV-A', 'SE180EV-A', 180, 'electric', 40, 226, 180, 220, 260, 260, 5, 26.5, 460, 280, 280, 120, 180, 44],
  ['Sumitomo Demag', 'IntElect2', 'IntElect 220/660', 220, 'electric', 45, 318, 200, 220, 250, 250, 5, 34.5, 520, 280, 280, 150, 175, 58],
  ['Sumitomo Demag', 'SE-EV-A', 'SE280EV-A', 280, 'electric', 50, 432, 220, 210, 220, 220, 5, 43.0, 590, 260, 260, 150, 165, 68],
  ['Sumitomo Demag', 'IntElect2', 'IntElect 350/1450', 350, 'electric', 60, 678, 240, 205, 210, 200, 5, 58.5, 680, 250, 250, 180, 160, 82],
  ['Sumitomo Demag', 'IntElect2', 'IntElect 500/2200', 500, 'electric', 70, 1078, 280, 198, 190, 180, 6, 80.0, 820, 230, 230, 200, 150, 105],

  // 5. ARBURG ALLROUNDER (7 models)
  ['ARBURG', 'ALLROUNDER', '270 C 400-100', 40, 'hydraulic', 22, 38, 100, 250, 160, 300, 4, 6.2, 275, 240, 240, 100, 150, 25],
  ['ARBURG', 'ALLROUNDER', '370 A 600-170', 60, 'electric', 28, 77, 125, 240, 260, 320, 4, 10.8, 350, 290, 290, 125, 180, 35],
  ['ARBURG', 'ALLROUNDER', '420 C 1000-290', 100, 'hydraulic', 35, 144, 150, 225, 175, 250, 5, 17.0, 425, 250, 250, 150, 150, 40],
  ['ARBURG', 'ALLROUNDER', '520 E 1500-400', 150, 'electric', 40, 214, 170, 220, 220, 260, 5, 24.0, 500, 280, 280, 175, 175, 50],
  ['ARBURG', 'ALLROUNDER', '570 H 2200-800', 220, 'hybrid', 48, 362, 200, 215, 280, 250, 5, 37.0, 575, 300, 300, 175, 180, 66],
  ['ARBURG', 'ALLROUNDER', '720 S 3200-1300', 320, 'hydraulic', 58, 634, 240, 200, 170, 195, 5, 53.0, 650, 230, 230, 225, 150, 86],
  ['ARBURG', 'ALLROUNDER', '920 S 5000-3200', 500, 'hydraulic', 75, 1325, 300, 192, 160, 160, 6, 88.0, 850, 210, 210, 250, 140, 125],

  // 6. KraussMaffei (7 models)
  ['KraussMaffei', 'CX', 'CX 80-380', 80, 'hydraulic', 32, 113, 140, 220, 160, 260, 4, 13.5, 450, 240, 240, 120, 150, 36],
  ['KraussMaffei', 'PX', 'PX 120-540', 120, 'electric', 36, 163, 160, 225, 250, 280, 5, 20.0, 420, 280, 280, 140, 180, 42],
  ['KraussMaffei', 'PX', 'PX 160-750', 160, 'electric', 42, 249, 180, 220, 240, 260, 5, 27.0, 480, 280, 280, 150, 180, 50],
  ['KraussMaffei', 'CX', 'CX 250-1400', 250, 'hydraulic', 52, 467, 220, 205, 170, 200, 5, 42.0, 650, 230, 230, 180, 150, 72],
  ['KraussMaffei', 'GX', 'GX 450-3000', 450, 'hydraulic', 65, 895, 270, 195, 160, 175, 5, 68.0, 850, 240, 240, 220, 150, 100],
  ['KraussMaffei', 'GX', 'GX 650-4300', 650, 'hydraulic', 80, 1759, 350, 188, 150, 145, 6, 104.0, 1050, 220, 220, 250, 140, 140],
  ['KraussMaffei', 'GX', 'GX 1100-8100', 1100, 'hydraulic', 105, 3810, 440, 180, 140, 120, 6, 162.0, 1450, 200, 200, 300, 130, 220],

  // 7. Yizumi (8 models)
  ['Yizumi', 'UN-A5', 'UN90A5', 90, 'hydraulic', 32, 120, 150, 210, 130, 225, 4, 13.8, 330, 220, 220, 100, 135, 32],
  ['Yizumi', 'UN-A5', 'UN120A5', 120, 'hydraulic', 36, 173, 170, 208, 135, 220, 5, 17.8, 380, 225, 225, 120, 135, 35],
  ['Yizumi', 'UN-A5', 'UN160A5', 160, 'hydraulic', 42, 249, 180, 202, 135, 210, 5, 24.0, 440, 225, 225, 140, 140, 48],
  ['Yizumi', 'FF Electric', 'FF200', 200, 'electric', 44, 304, 200, 218, 250, 260, 5, 31.0, 500, 280, 280, 150, 175, 52],
  ['Yizumi', 'UN-A5', 'UN260A5', 260, 'hydraulic', 52, 467, 220, 195, 130, 190, 5, 39.0, 560, 215, 215, 160, 130, 68],
  ['Yizumi', 'UN-A5', 'UN360A5', 360, 'hydraulic', 62, 815, 270, 188, 122, 170, 5, 58.0, 680, 200, 200, 190, 125, 90],
  ['Yizumi', 'UN-A5', 'UN560A5', 560, 'hydraulic', 80, 1709, 340, 178, 115, 140, 6, 96.0, 880, 190, 190, 240, 115, 135],
  ['Yizumi', 'DP Two-Platen', 'DP900', 900, 'hydraulic', 100, 3298, 420, 172, 110, 120, 6, 145.0, 1280, 180, 180, 280, 110, 195],

  // 8. Nissei & JSW All-Electric (6 models)
  ['Nissei', 'NEX-V', 'NEX80V-9E', 80, 'electric', 28, 86, 140, 235, 300, 320, 4, 11.8, 320, 300, 300, 80, 200, 25],
  ['Nissei', 'NEX-V', 'NEX110V-12E', 110, 'electric', 32, 120, 150, 230, 300, 300, 5, 16.5, 360, 300, 300, 90, 190, 32],
  ['Nissei', 'NEX-V', 'NEX140V-18E', 140, 'electric', 36, 173, 170, 225, 280, 280, 5, 22.0, 410, 290, 290, 100, 180, 38],
  ['JSW', 'J-ADS', 'J180ADS-310U', 180, 'electric', 42, 249, 180, 220, 260, 260, 5, 28.0, 460, 280, 280, 120, 180, 46],
  ['JSW', 'J-ADS', 'J220ADS-460U', 220, 'electric', 46, 332, 200, 215, 250, 240, 5, 35.5, 520, 275, 275, 140, 170, 56],
  ['JSW', 'J-ADS', 'J350ADS-890U', 350, 'electric', 60, 678, 240, 205, 210, 200, 5, 59.0, 680, 250, 250, 170, 160, 80],
]

export const COMMERCIAL_MACHINES: CommercialMachineSpec[] = RAW_MACHINES.map((row, idx) => ({
  id: `cat-mach-${idx + 1}`,
  brand: row[0],
  series: row[1],
  model: row[2],
  clamp_ton: row[3],
  power_method: row[4],
  screw_mm: row[5],
  max_shot_cm3: row[6],
  max_inj_stroke_mm: row[7],
  max_inj_pressure_mpa: row[8],
  max_inj_velocity_mm_s: row[9],
  max_screw_rpm: row[10],
  barrel_zones: row[11],
  max_plasticizing_g_s: row[12],
  max_opening_stroke_mm: row[13],
  max_closing_speed_mm_s: row[14],
  max_opening_speed_mm_s: row[15],
  max_ejection_stroke_mm: row[16],
  max_ejection_speed_mm_s: row[17],
  max_ejection_force_kn: row[18],
}))

export const COMMERCIAL_MACHINE_BRANDS: string[] = Array.from(
  new Set(COMMERCIAL_MACHINES.map((m) => m.brand)),
)

export function toMachineAsset(spec: CommercialMachineSpec): MachineAsset {
  return {
    id: `mach-${spec.clamp_ton}t-${Date.now()}`,
    isPreset: false,
    machine_serial_no: `IMM-${spec.clamp_ton}T-${spec.screw_mm}`,
    machine_trademark: `${spec.brand} ${spec.series}`,
    machine_type: spec.model,
    machine_clamp_force_ton: spec.clamp_ton,
    power_method: spec.power_method,
    injector_screw_diameter_mm: spec.screw_mm,
    injector_max_injection_stroke_mm: spec.max_inj_stroke_mm,
    machine_barrel_temperature_stage: spec.barrel_zones,
    injector_max_shot_volume_cm3: spec.max_shot_cm3,
    injector_max_injection_pressure: spec.max_inj_pressure_mpa,
    injector_max_holding_pressure: Math.round(spec.max_inj_pressure_mpa * 0.8),
    injector_max_injection_velocity: spec.max_inj_velocity_mm_s,
    injector_max_screw_rotation_speed: spec.max_screw_rpm,
    machine_max_injection_stage: 6,
    machine_max_holding_stage: 3,
    machine_max_metering_stage: 2,
    machine_max_opening_and_clamping_stage: 4,
    machine_max_ejector_stage: 4,
    max_opening_stroke_mm: spec.max_opening_stroke_mm,
    max_closing_speed_mm_s: spec.max_closing_speed_mm_s,
    max_opening_speed_mm_s: spec.max_opening_speed_mm_s,
    max_ejection_stroke_mm: spec.max_ejection_stroke_mm,
    max_ejection_speed_mm_s: spec.max_ejection_speed_mm_s,
    max_ejection_force_kn: spec.max_ejection_force_kn,
    max_plasticizing_g_s: spec.max_plasticizing_g_s,
    notes: `${spec.brand} ${spec.model} (${spec.clamp_ton}T · Ø${spec.screw_mm}mm)`,
    updatedAt: Date.now(),
  }
}
