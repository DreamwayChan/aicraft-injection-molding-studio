import type { PolymerAsset } from '../../types/aicraft'

export interface CommercialPolymerSpec {
  id: string
  abbreviation: string
  family: string
  supplier: string
  grade: string
  melt_density: number
  recommend_melt_temperature: number
  min_melt_temperature: number
  max_melt_temperature: number
  recommend_mold_temperature: number
  ejection_temperature: number
  thermal_diffusivity: number
  shrinkage_percent: number
  recommend_back_pressure: number
  drying_temp_c: number
  drying_time_h: number
  filler?: string
  filler_percentage?: number
  application: string
}

type PolymerTuple = [
  abbr: string,
  family: string,
  supplier: string,
  grade: string,
  meltDensity: number,
  recMelt: number,
  minMelt: number,
  maxMelt: number,
  recMold: number,
  ejectTemp: number,
  thermalDiff: number,
  shrinkPct: number,
  backPres: number,
  dryTemp: number,
  dryHours: number,
  fillerCode: string,
  fillerPct: number,
  app: string,
]

const RAW_POLYMERS: PolymerTuple[] = [
  // 1. ABS / ASA / SAN / MABS (18 grades)
  ['ABS', 'Styrenics', 'Chi Mei', 'Polylac PA-757', 0.94, 225, 200, 250, 60, 85, 0.080, 0.55, 6, 80, 3, '', 0, 'General purpose glossy housing'],
  ['ABS', 'Styrenics', 'Chi Mei', 'Polylac PA-707K', 0.94, 220, 195, 245, 55, 84, 0.080, 0.55, 5, 80, 3, '', 0, 'High-flow thin-wall appliance'],
  ['ABS', 'Styrenics', 'Chi Mei', 'Polylac PA-765A', 1.06, 205, 190, 225, 55, 80, 0.078, 0.50, 5, 80, 4, '', 0, 'UL94 V-0 flame retardant enclosure'],
  ['ABS', 'Styrenics', 'Chi Mei', 'Polylac PA-777D', 0.95, 240, 220, 265, 70, 96, 0.079, 0.50, 7, 85, 4, '', 0, 'Super heat-resistant automotive trim'],
  ['ASA', 'Styrenics', 'Chi Mei', 'Kibisan PW-957', 0.96, 235, 215, 260, 65, 88, 0.078, 0.55, 6, 85, 4, '', 0, 'UV weatherable exterior grille'],
  ['SAN', 'Styrenics', 'Chi Mei', 'Kibisan PN-117L', 0.96, 225, 200, 250, 60, 86, 0.081, 0.45, 6, 80, 3, '', 0, 'Transparent cosmetic & blender jar'],
  ['ABS', 'Styrenics', 'LG Chem', 'HI121H', 0.94, 225, 200, 250, 60, 85, 0.080, 0.55, 6, 80, 3, '', 0, 'Balanced impact & flow housing'],
  ['ABS', 'Styrenics', 'LG Chem', 'AF312B', 1.07, 205, 190, 220, 55, 80, 0.078, 0.50, 5, 80, 4, '', 0, 'Flame retardant V-0 OA housing'],
  ['ABS', 'Styrenics', 'LG Chem', 'XR401', 0.95, 240, 220, 265, 70, 95, 0.079, 0.50, 7, 85, 4, '', 0, 'High-heat automotive interior console'],
  ['ASA', 'Styrenics', 'LG Chem', 'LI912', 0.96, 235, 215, 260, 65, 88, 0.078, 0.55, 6, 85, 4, '', 0, 'Outdoor solar & mirror housing'],
  ['MABS', 'Styrenics', 'LG Chem', 'TR558A', 0.97, 230, 210, 250, 60, 84, 0.079, 0.50, 6, 80, 4, '', 0, 'Crystal-clear chemical resistant ABS'],
  ['ABS', 'Styrenics', 'Toray', 'Toyolac 700-314', 0.94, 225, 200, 250, 60, 85, 0.080, 0.55, 6, 80, 3, '', 0, 'Electroplating & precision consumer'],
  ['MABS', 'Styrenics', 'Toray', 'Toyolac 920-555', 0.97, 230, 210, 250, 60, 84, 0.079, 0.50, 6, 80, 4, '', 0, 'Transparent medical & appliance bezel'],
  ['ABS', 'Styrenics', 'Lotte Chemical', 'Starex SD-0150', 0.94, 225, 200, 250, 60, 85, 0.080, 0.55, 6, 80, 3, '', 0, 'Standard rigid consumer electronics'],
  ['ABS', 'Styrenics', 'Lotte Chemical', 'Starex VH-0815', 1.06, 205, 190, 220, 55, 80, 0.078, 0.50, 5, 80, 4, '', 0, 'UL94 V-0 power adapter shell'],
  ['ABS', 'Styrenics', 'INEOS Styrolution', 'Novodur P2H-AT', 0.94, 230, 210, 255, 65, 87, 0.080, 0.55, 6, 80, 3, '', 0, 'Antistatic high-gloss interior'],
  ['ABS', 'Styrenics', 'INEOS Styrolution', 'Terluran GP-22', 0.94, 230, 210, 255, 60, 86, 0.080, 0.55, 6, 80, 3, '', 0, 'Global benchmark injection ABS'],
  ['ASA', 'Styrenics', 'INEOS Styrolution', 'Luran S 777K', 0.96, 240, 220, 265, 70, 90, 0.078, 0.55, 7, 85, 4, '', 0, 'High-impact exterior automotive'],

  // 2. PC - Polycarbonate (16 grades)
  ['PC', 'PC', 'Covestro', 'Makrolon 2405', 1.08, 290, 275, 315, 85, 125, 0.075, 0.60, 8, 120, 4, '', 0, 'Easy-flow optical & thin-wall PC'],
  ['PC', 'PC', 'Covestro', 'Makrolon 2805', 1.08, 300, 280, 320, 90, 128, 0.075, 0.65, 8, 120, 4, '', 0, 'Medium-viscosity structural housing'],
  ['PC', 'PC', 'Covestro', 'Makrolon 2205', 1.08, 285, 270, 310, 80, 122, 0.076, 0.60, 7, 120, 4, '', 0, 'Ultra-high-flow thin-wall light guide'],
  ['PC', 'PC', 'Covestro', 'Makrolon 6555', 1.10, 295, 280, 315, 85, 125, 0.075, 0.60, 8, 120, 4, '', 0, 'Halogen-free UL94 V-0 electrical'],
  ['PC', 'PC', 'Covestro', 'Makrolon LED2245', 1.08, 285, 270, 305, 85, 124, 0.076, 0.60, 7, 120, 4, '', 0, 'Automotive LED collimator optics'],
  ['PC', 'PC', 'Covestro', 'Makrolon 9415', 1.15, 305, 290, 325, 95, 132, 0.082, 0.35, 9, 120, 4, 'gf_short', 10, '10% GF flame-retardant chassis'],
  ['PC', 'PC', 'SABIC', 'Lexan 141R', 1.08, 295, 280, 320, 85, 126, 0.075, 0.60, 8, 120, 4, '', 0, 'General purpose medium-flow PC'],
  ['PC', 'PC', 'SABIC', 'Lexan 121R', 1.08, 288, 275, 310, 80, 124, 0.076, 0.60, 7, 120, 4, '', 0, 'High-flow multi-cavity precision'],
  ['PC', 'PC', 'SABIC', 'Lexan 940A', 1.10, 295, 280, 315, 85, 125, 0.075, 0.60, 8, 120, 4, '', 0, 'Flame retardant V-0 electronic bezel'],
  ['PC', 'PC', 'SABIC', 'Lexan DMX2415', 1.09, 295, 280, 315, 90, 122, 0.075, 0.58, 8, 120, 4, '', 0, 'Scratch-resistant high-gloss cover'],
  ['PC', 'PC', 'SABIC', 'Lexan 500R', 1.15, 305, 290, 325, 95, 132, 0.082, 0.35, 9, 120, 4, 'gf_short', 10, '10% GF dimensional stability frame'],
  ['PC', 'PC', 'SABIC', 'Lexan EXL1414T', 1.07, 295, 280, 315, 85, 122, 0.075, 0.62, 8, 120, 4, 'silicone', 3, 'Silicone copolymer low-temp impact'],
  ['PC', 'PC', 'Mitsubishi Eng.', 'Iupilon S-3000R', 1.08, 295, 280, 315, 85, 126, 0.075, 0.60, 8, 120, 4, '', 0, 'Optical lens & medical housing'],
  ['PC', 'PC', 'Mitsubishi Eng.', 'Iupilon H-4000', 1.08, 285, 270, 305, 80, 122, 0.076, 0.60, 7, 120, 4, '', 0, 'Super-high-flow thin light guide'],
  ['PC', 'PC', 'Lotte Chemical', 'Infino SC-1220UR', 1.08, 290, 275, 315, 85, 125, 0.075, 0.60, 8, 120, 4, '', 0, 'UV-stabilized headlamp lens'],
  ['PC', 'PC', 'Chi Mei', 'Wonderlite PC-110', 1.08, 295, 280, 315, 85, 125, 0.075, 0.60, 8, 120, 4, '', 0, 'Standard optical & industrial sheet'],

  // 3. PC+ABS / PC+PBT / PC+ASA Alloys (14 grades)
  ['PC+ABS', 'PC Alloys', 'Covestro', 'Bayblend T65 XF', 1.02, 260, 240, 280, 75, 105, 0.077, 0.58, 7, 100, 4, '', 0, 'Automotive cockpit & cluster trim'],
  ['PC+ABS', 'PC Alloys', 'Covestro', 'Bayblend T85 XF', 1.04, 265, 245, 285, 80, 110, 0.077, 0.60, 7, 105, 4, '', 0, 'High-heat structural cockpit carrier'],
  ['PC+ABS', 'PC Alloys', 'Covestro', 'Bayblend FR3010', 1.08, 250, 235, 270, 70, 98, 0.076, 0.52, 6, 95, 4, '', 0, 'Halogen-free V-0 IT & charger housing'],
  ['PC+PBT', 'PC Alloys', 'Covestro', 'Makroblend UT235M', 1.12, 265, 250, 280, 70, 105, 0.082, 0.85, 7, 110, 4, 'elastomer_impact', 10, 'Chemical-resistant bumper & lawn gear'],
  ['PC+ABS', 'PC Alloys', 'SABIC', 'Cycoloy C1200HF', 1.02, 265, 245, 285, 75, 106, 0.077, 0.60, 7, 100, 4, '', 0, 'High-flow low-temp ductile housing'],
  ['PC+ABS', 'PC Alloys', 'SABIC', 'Cycoloy C2950', 1.08, 250, 235, 270, 70, 98, 0.076, 0.52, 6, 95, 4, '', 0, 'UL94 V-0 medical & server bezel'],
  ['PC+ABS', 'PC Alloys', 'SABIC', 'Cycoloy CX7240', 1.07, 255, 240, 275, 70, 100, 0.077, 0.55, 7, 95, 4, '', 0, 'Thin-wall EV battery module cover'],
  ['PC+PBT', 'PC Alloys', 'SABIC', 'Xenoy 5220U', 1.12, 265, 250, 280, 70, 105, 0.082, 0.85, 7, 110, 4, 'elastomer_impact', 12, 'Fuel/chemical resistant exterior'],
  ['PC+ASA', 'PC Alloys', 'SABIC', 'Geloy XP4034', 1.03, 265, 245, 285, 75, 104, 0.077, 0.58, 7, 100, 4, '', 0, 'Weatherable outdoor unpainted trim'],
  ['PC+ABS', 'PC Alloys', 'LG Chem', 'Lupoy GN5001RF', 1.08, 250, 235, 270, 70, 98, 0.076, 0.50, 6, 95, 4, '', 0, 'Eco-FR thin notebook chassis'],
  ['PC+ABS', 'PC Alloys', 'LG Chem', 'Lupoy GP5206', 1.18, 270, 255, 290, 80, 114, 0.088, 0.25, 8, 100, 4, 'gf_short', 20, '20% GF structural laptop mid-frame'],
  ['PC+ABS', 'PC Alloys', 'Kingfa', 'JH820', 1.02, 260, 240, 280, 75, 104, 0.077, 0.58, 7, 100, 4, '', 0, 'Electroplating & automotive interior'],
  ['PC+ABS', 'PC Alloys', 'Kingfa', 'FR3005', 1.08, 250, 235, 268, 70, 96, 0.076, 0.50, 6, 95, 4, '', 0, 'Halogen-free FR smart meter shell'],
  ['PC+ABS', 'PC Alloys', 'Chi Mei', 'Wonderloy PC-540', 1.08, 250, 235, 270, 70, 98, 0.076, 0.52, 6, 95, 4, '', 0, 'Thin-wall V-0 power supply'],

  // 4. PP - Polypropylene (20 grades)
  ['PP', 'PP', 'SABIC', '575P', 0.78, 220, 195, 255, 35, 90, 0.083, 1.50, 5, 80, 1, '', 0, 'High-flow homopolymer packaging'],
  ['PP', 'PP', 'SABIC', '512A', 0.78, 215, 195, 250, 35, 90, 0.083, 1.55, 5, 80, 1, '', 0, 'General housewares & closures'],
  ['PP', 'PP', 'SABIC', 'FPC55', 0.77, 230, 205, 265, 30, 88, 0.084, 1.40, 5, 80, 1, '', 0, 'Ultra-fast thin-wall food container'],
  ['PP', 'PP', 'SABIC', 'PPc 83MF10', 0.78, 220, 195, 255, 40, 88, 0.083, 1.45, 5, 80, 1, 'elastomer_impact', 8, 'Impact copolymer crate & luggage'],
  ['PP', 'PP', 'SABIC', 'Stamax 30YM240', 0.98, 245, 230, 270, 55, 115, 0.105, 0.45, 4, 90, 2, 'gf_long', 30, '30% LGF automotive front-end module'],
  ['PP', 'PP', 'LyondellBasell', 'Moplen HP500N', 0.78, 220, 195, 255, 35, 90, 0.083, 1.50, 5, 80, 1, '', 0, 'Standard homopolymer caps & closures'],
  ['PP', 'PP', 'LyondellBasell', 'Moplen EP440G', 0.78, 220, 195, 255, 40, 88, 0.083, 1.45, 5, 80, 1, 'elastomer_impact', 10, 'Heterophasic high-impact industrial'],
  ['PP', 'PP', 'LyondellBasell', 'Hostacom TRC 333N', 0.91, 225, 205, 255, 45, 98, 0.096, 0.95, 6, 85, 2, 'talc', 20, '20% Talc scratch-resistant pillar trim'],
  ['PP', 'PP', 'LyondellBasell', 'Hostacom G3 N01', 0.98, 235, 215, 260, 50, 112, 0.104, 0.50, 6, 85, 2, 'gf_short', 30, '30% GF washing machine drum & bracket'],
  ['PP', 'PP', 'Borealis', 'BJ380MO', 0.77, 230, 205, 265, 35, 88, 0.084, 1.35, 5, 80, 1, '', 0, 'High-flow block copolymer pails'],
  ['PP', 'PP', 'Borealis', 'BF970MO', 0.78, 225, 200, 260, 35, 92, 0.084, 1.40, 5, 80, 1, '', 0, 'Nucleated rigid thin-wall packaging'],
  ['PP', 'PP', 'Borealis', 'Daplen EE188AI', 0.88, 225, 205, 255, 45, 96, 0.094, 0.95, 6, 85, 2, 'talc', 15, '15% Talc automotive instrument panel'],
  ['PP', 'PP', 'ExxonMobil', 'PP1024E4', 0.78, 220, 195, 255, 35, 90, 0.083, 1.50, 5, 80, 1, '', 0, 'Medical syringe & labware homopolymer'],
  ['PP', 'PP', 'ExxonMobil', 'PP7032E3', 0.78, 220, 195, 255, 40, 88, 0.083, 1.45, 5, 80, 1, 'elastomer_impact', 8, 'Medium-impact automotive battery case'],
  ['PP', 'PP', 'Sinopec', 'PPH-T03', 0.78, 215, 195, 250, 35, 90, 0.083, 1.55, 5, 80, 1, '', 0, 'General purpose rigid molding'],
  ['PP', 'PP', 'Sinopec', 'K8003', 0.78, 220, 195, 255, 40, 88, 0.083, 1.45, 5, 80, 1, 'elastomer_impact', 10, 'Impact copolymer appliance base'],
  ['PP', 'PP', 'Sinopec', 'M2600R', 0.77, 225, 200, 260, 35, 89, 0.084, 1.40, 5, 80, 1, '', 0, 'Random copolymer transparent storage'],
  ['PP', 'PP', 'Kingfa', 'ABP-2020', 0.91, 225, 205, 255, 45, 98, 0.096, 0.95, 6, 85, 2, 'talc', 20, '20% Talc low-VOC door panel'],
  ['PP', 'PP', 'Kingfa', 'PA-30G', 0.98, 235, 215, 260, 50, 112, 0.104, 0.50, 6, 85, 2, 'gf_short', 30, '30% GF HVAC fan shroud'],
  ['PP', 'PP', 'Formosa', 'Yungsox 3080', 0.77, 225, 200, 255, 35, 88, 0.084, 1.40, 5, 80, 1, '', 0, 'Clarified random copolymer medical'],

  // 5. PA6 - Polyamide 6 (16 grades)
  ['PA6', 'PA6', 'BASF', 'Ultramid B3S', 0.97, 255, 240, 280, 75, 130, 0.092, 1.20, 5, 80, 5, '', 0, 'Fast-cycling unfilled thin clips'],
  ['PA6', 'PA6', 'BASF', 'Ultramid B3K', 0.97, 255, 240, 280, 75, 130, 0.092, 1.25, 5, 80, 5, '', 0, 'Stabilized mechanical housing'],
  ['PA6', 'PA6', 'BASF', 'Ultramid B3EG3', 1.08, 265, 250, 285, 80, 150, 0.102, 0.65, 6, 80, 5, 'gf_short', 15, '15% GF medium-stiffness bracket'],
  ['PA6', 'PA6', 'BASF', 'Ultramid B3EG6', 1.18, 275, 260, 295, 85, 165, 0.112, 0.40, 7, 80, 5, 'gf_short', 30, '30% GF power tool & pedal housing'],
  ['PA6', 'PA6', 'BASF', 'Ultramid B3WG6', 1.18, 275, 260, 295, 85, 168, 0.112, 0.40, 7, 80, 5, 'gf_short', 30, '30% GF heat-aged engine cover'],
  ['PA6', 'PA6', 'BASF', 'Ultramid B3EG10', 1.36, 285, 270, 300, 90, 178, 0.125, 0.25, 8, 80, 5, 'gf_short', 50, '50% GF metal-replacement mount'],
  ['PA6', 'PA6', 'BASF', 'Ultramid B3GM35', 1.24, 275, 260, 295, 85, 160, 0.115, 0.50, 7, 80, 5, 'gf_mineral', 35, '15% GF + 20% Mineral low-warpage cover'],
  ['PA6', 'PA6', 'LANXESS', 'Durethan B30S', 0.97, 255, 240, 280, 75, 130, 0.092, 1.20, 5, 80, 5, '', 0, 'Unfilled cable ties & fasteners'],
  ['PA6', 'PA6', 'LANXESS', 'Durethan BKV30H2.0', 1.18, 275, 260, 295, 85, 165, 0.112, 0.40, 7, 80, 5, 'gf_short', 30, '30% GF automotive structural'],
  ['PA6', 'PA6', 'LANXESS', 'Durethan BG30X', 1.18, 270, 255, 290, 85, 155, 0.110, 0.55, 7, 80, 5, 'glass_beads', 30, 'GF + Glass Beads ultra-flat housing'],
  ['PA6', 'PA6', 'Envalior (DSM)', 'Akulon K222-D', 0.97, 255, 240, 280, 75, 130, 0.092, 1.20, 5, 80, 5, '', 0, 'High-flow unfilled terminal block'],
  ['PA6', 'PA6', 'Envalior (DSM)', 'Akulon K224-G6', 1.18, 275, 260, 295, 85, 165, 0.112, 0.40, 7, 80, 5, 'gf_short', 30, '30% GF industrial valve & gear'],
  ['PA6', 'PA6', 'Toray', 'Amilan CM1017', 0.97, 255, 240, 280, 75, 130, 0.092, 1.20, 5, 80, 5, '', 0, 'Fast-crystallizing connector PA6'],
  ['PA6', 'PA6', 'Toray', 'Amilan CM1011G-30', 1.18, 275, 260, 295, 85, 165, 0.112, 0.40, 7, 80, 5, 'gf_short', 30, '30% GF automotive intake component'],
  ['PA6', 'PA6', 'Kingfa', 'PA6-G30', 1.18, 270, 255, 290, 85, 164, 0.112, 0.42, 7, 80, 5, 'gf_short', 30, '30% GF general industrial bracket'],
  ['PA6', 'PA6', 'Kingfa', 'PA6-FR25', 1.16, 260, 245, 278, 80, 152, 0.105, 0.50, 6, 85, 5, 'gf_short', 25, 'Halogen-free V-0 EV high-voltage plug'],

  // 6. PA66 / PA12 / PPA (18 grades)
  ['PA66', 'PA66 & PPA', 'Celanese (DuPont)', 'Zytel 101L', 0.98, 285, 270, 305, 80, 165, 0.095, 1.45, 6, 80, 6, '', 0, 'Industry standard unfilled PA66'],
  ['PA66', 'PA66 & PPA', 'Celanese (DuPont)', 'Zytel ST801', 0.95, 285, 270, 305, 80, 155, 0.092, 1.50, 6, 80, 6, 'elastomer_impact', 18, 'Super-tough impact-modified PA66'],
  ['PA66', 'PA66 & PPA', 'Celanese (DuPont)', 'Zytel 70G13L', 1.07, 290, 275, 310, 85, 185, 0.104, 0.70, 6, 80, 6, 'gf_short', 13, '13% GF radiator clip & fastener'],
  ['PA66', 'PA66 & PPA', 'Celanese (DuPont)', 'Zytel 70G30HSLR', 1.19, 295, 280, 312, 90, 200, 0.115, 0.45, 7, 80, 6, 'gf_short', 30, '30% GF hydrolysis-resistant coolant tank'],
  ['PA66', 'PA66 & PPA', 'Celanese (DuPont)', 'Zytel 70G50HSL', 1.37, 300, 285, 315, 95, 210, 0.128, 0.28, 8, 80, 6, 'gf_short', 50, '50% GF high-modulus transmission mount'],
  ['PPA', 'PA66 & PPA', 'Celanese (DuPont)', 'Zytel HTN 51G35HSL', 1.28, 325, 315, 340, 140, 235, 0.122, 0.32, 8, 100, 6, 'gf_short', 35, '35% GF high-temp automotive thermostat'],
  ['PA66', 'PA66 & PPA', 'BASF', 'Ultramid A3K', 0.98, 285, 270, 305, 80, 165, 0.095, 1.45, 6, 80, 6, '', 0, 'Stabilized bearing cage & cam'],
  ['PA66', 'PA66 & PPA', 'BASF', 'Ultramid A3EG6', 1.19, 295, 280, 312, 90, 200, 0.115, 0.45, 7, 80, 6, 'gf_short', 30, '30% GF structural solenoid housing'],
  ['PA66', 'PA66 & PPA', 'BASF', 'Ultramid A3WG10', 1.37, 300, 285, 315, 95, 210, 0.128, 0.28, 8, 80, 6, 'gf_short', 50, '50% GF heat-stabilized bracket'],
  ['PPA', 'PA66 & PPA', 'BASF', 'Ultramid T KR 4355G5', 1.22, 320, 310, 335, 130, 225, 0.118, 0.38, 8, 100, 6, 'gf_short', 25, 'PA6T/6 25% GF reflow connector'],
  ['PA12', 'PA66 & PPA', 'EMS-Grivory', 'Grilamid L20G', 0.90, 235, 215, 260, 60, 115, 0.090, 0.95, 5, 80, 4, '', 0, 'Low-moisture fuel & pneumatic fitting'],
  ['PA12', 'PA66 & PPA', 'EMS-Grivory', 'Grilamid TR90', 0.91, 250, 235, 270, 70, 118, 0.086, 0.65, 6, 80, 4, '', 0, 'Transparent amorphous eyewear frame'],
  ['PPA', 'PA66 & PPA', 'EMS-Grivory', 'Grivory GV-5H', 1.40, 305, 290, 325, 110, 215, 0.130, 0.22, 8, 90, 5, 'gf_short', 50, '50% GF die-cast zinc replacement'],
  ['PA12', 'PA66 & PPA', 'Arkema', 'Rilsamid AESNO TL', 0.90, 235, 215, 260, 60, 115, 0.090, 0.95, 5, 80, 4, '', 0, 'Quick-connect fluid coupler'],
  ['PA66', 'PA66 & PPA', 'Ascend', 'Vydyne 21SPC', 0.98, 285, 270, 305, 80, 165, 0.095, 1.45, 6, 80, 6, '', 0, 'High-productivity cable tie PA66'],
  ['PA66', 'PA66 & PPA', 'Ascend', 'Vydyne R530H', 1.19, 295, 280, 312, 90, 200, 0.115, 0.45, 7, 80, 6, 'gf_short', 30, '30% GF under-hood cooling manifold'],
  ['PA66', 'PA66 & PPA', 'Kingfa', 'PA66-G30', 1.19, 292, 278, 310, 88, 198, 0.115, 0.45, 7, 80, 6, 'gf_short', 30, '30% GF thermal-break & industrial'],
  ['PPA', 'PA66 & PPA', 'Kingfa', 'PA10T-G30', 1.24, 320, 310, 335, 135, 230, 0.120, 0.35, 8, 105, 6, 'gf_short', 30, 'Bio-based PA10T SMT LED/USB-C'],

  // 7. POM - Polyoxymethylene Acetal (12 grades)
  ['POM', 'POM', 'Polyplastics', 'Duracon M90-44', 1.18, 195, 185, 215, 80, 125, 0.095, 2.00, 5, 90, 3, '', 0, 'Standard copolymer precision gear'],
  ['POM', 'POM', 'Polyplastics', 'Duracon M270-44', 1.18, 190, 180, 210, 75, 122, 0.096, 1.95, 5, 90, 3, '', 0, 'High-flow thin-wall zipper & clip'],
  ['POM', 'POM', 'Polyplastics', 'Duracon NW-02', 1.20, 195, 185, 210, 80, 124, 0.095, 1.95, 5, 90, 3, 'silicone', 3, 'Low-friction silent gear & slider'],
  ['POM', 'POM', 'Polyplastics', 'Duracon GH-25', 1.38, 200, 190, 215, 90, 138, 0.112, 0.75, 6, 90, 3, 'gf_short', 25, '25% GF high-rigidity pump housing'],
  ['POM', 'POM', 'Celanese', 'Hostaform C9021', 1.18, 198, 185, 215, 85, 126, 0.095, 2.00, 5, 90, 3, '', 0, 'Global standard acetal copolymer'],
  ['POM', 'POM', 'Celanese', 'Hostaform C27021', 1.18, 192, 180, 210, 80, 123, 0.096, 1.95, 5, 90, 3, '', 0, 'Fast-fill multi-cavity mechanism'],
  ['POM', 'POM', 'Celanese', 'Hostaform C9021 TF', 1.26, 195, 185, 210, 85, 124, 0.096, 1.90, 5, 90, 3, 'ptfe', 15, 'PTFE wear-resistant bushing'],
  ['POM', 'POM', 'Delrin (DuPont)', 'Delrin 500P', 1.19, 210, 200, 222, 90, 132, 0.098, 2.10, 5, 80, 3, '', 0, 'Homopolymer high-fatigue gear'],
  ['POM', 'POM', 'Delrin (DuPont)', 'Delrin 100P', 1.19, 215, 205, 225, 95, 135, 0.098, 2.15, 6, 80, 3, '', 0, 'High-viscosity super-tough acetal'],
  ['POM', 'POM', 'Delrin (DuPont)', 'Delrin 500AF', 1.28, 210, 200, 220, 90, 130, 0.098, 2.00, 5, 80, 3, 'ptfe', 20, '20% PTFE fiber low-wear bearing'],
  ['POM', 'POM', 'BASF', 'Ultraform N2320 003', 1.18, 198, 185, 215, 85, 125, 0.095, 2.00, 5, 90, 3, '', 0, 'Fuel sender & valve component'],
  ['POM', 'POM', 'Kolon', 'Kocetal K300', 1.18, 195, 185, 215, 80, 125, 0.095, 2.00, 5, 90, 3, '', 0, 'Precision consumer actuator'],

  // 8. PBT & PET (14 grades)
  ['PBT', 'PBT & PET', 'BASF', 'Ultradur B4520', 1.12, 255, 240, 270, 65, 145, 0.098, 1.65, 6, 120, 4, '', 0, 'Unfilled low-warpage connector'],
  ['PBT', 'PBT & PET', 'BASF', 'Ultradur B4300G3', 1.22, 260, 245, 275, 75, 168, 0.108, 0.65, 6, 120, 4, 'gf_short', 15, '15% GF automotive plug housing'],
  ['PBT', 'PBT & PET', 'BASF', 'Ultradur B4300G6', 1.34, 260, 245, 275, 80, 180, 0.118, 0.38, 7, 120, 4, 'gf_short', 30, '30% GF sensor & ECU housing'],
  ['PBT', 'PBT & PET', 'BASF', 'Ultradur B4406G6', 1.46, 255, 245, 268, 80, 178, 0.120, 0.35, 6, 120, 4, 'gf_short', 30, 'UL94 V-0 30% GF relay & breaker'],
  ['PBT', 'PBT & PET', 'SABIC', 'Valox 310SEO', 1.22, 250, 240, 265, 65, 142, 0.098, 1.55, 6, 120, 4, '', 0, 'Unfilled V-0 electrical bobbin'],
  ['PBT', 'PBT & PET', 'SABIC', 'Valox 420', 1.34, 260, 245, 275, 80, 180, 0.118, 0.38, 7, 120, 4, 'gf_short', 30, '30% GF motor end-cap & switch'],
  ['PBT', 'PBT & PET', 'SABIC', 'Valox 420SEO', 1.46, 255, 245, 268, 80, 178, 0.120, 0.35, 6, 120, 4, 'gf_short', 30, '30% GF V-0 EV charging connector'],
  ['PBT', 'PBT & PET', 'Polyplastics', 'Duranex 2002', 1.12, 255, 240, 270, 65, 145, 0.098, 1.65, 6, 120, 4, '', 0, 'Unfilled wire-to-board lock'],
  ['PBT', 'PBT & PET', 'Polyplastics', 'Duranex 3300', 1.34, 260, 245, 275, 80, 180, 0.118, 0.38, 7, 120, 4, 'gf_short', 30, '30% GF precision automotive'],
  ['PBT', 'PBT & PET', 'Polyplastics', 'Duranex 3316', 1.46, 255, 245, 268, 80, 178, 0.120, 0.35, 6, 120, 4, 'gf_short', 30, '30% GF V-0 coil bobbin & fan'],
  ['PBT', 'PBT & PET', 'Celanese', 'Crastin SK605', 1.34, 260, 245, 275, 80, 180, 0.118, 0.38, 7, 120, 4, 'gf_short', 30, '30% GF low-viscosity harness'],
  ['PET', 'PBT & PET', 'Celanese', 'Rynite 530', 1.40, 285, 275, 300, 100, 195, 0.122, 0.32, 7, 135, 4, 'gf_short', 30, '30% GF high-stiffness structural PET'],
  ['PBT', 'PBT & PET', 'Toray', 'Toraycon 1101G-30', 1.34, 260, 245, 275, 80, 180, 0.118, 0.38, 7, 120, 4, 'gf_short', 30, '30% GF electronic module frame'],
  ['PBT', 'PBT & PET', 'Chang Chun', 'PBT 4130', 1.46, 255, 245, 268, 80, 178, 0.120, 0.35, 6, 120, 4, 'gf_short', 30, '30% GF V-0 power connector'],

  // 9. PMMA - Acrylic (9 grades)
  ['PMMA', 'PMMA', 'Mitsubishi', 'Acrypet VH001', 1.05, 245, 225, 265, 75, 92, 0.076, 0.50, 8, 90, 4, '', 0, 'Heat-resistant tail-lamp lens'],
  ['PMMA', 'PMMA', 'Mitsubishi', 'Acrypet TF8', 1.05, 235, 220, 255, 70, 86, 0.076, 0.50, 7, 85, 4, '', 0, 'High-flow thin light guide plate'],
  ['PMMA', 'PMMA', 'Mitsubishi', 'Acrypet IRD70', 1.04, 240, 220, 260, 70, 85, 0.075, 0.55, 7, 85, 4, 'elastomer_impact', 12, 'Impact-modified thick cosmetic cap'],
  ['PMMA', 'PMMA', 'Röhm', 'Plexiglas 8N', 1.05, 245, 230, 265, 75, 94, 0.076, 0.50, 8, 90, 4, '', 0, 'Automotive optical lens benchmark'],
  ['PMMA', 'PMMA', 'Röhm', 'Plexiglas 7N', 1.05, 240, 225, 260, 70, 88, 0.076, 0.50, 8, 85, 4, '', 0, 'Easy-flow optical cover & dial'],
  ['PMMA', 'PMMA', 'Röhm', 'Plexiglas zk6BR', 1.04, 240, 220, 260, 70, 85, 0.075, 0.55, 7, 85, 4, 'elastomer_impact', 15, 'High-impact outdoor display cover'],
  ['PMMA', 'PMMA', 'Chi Mei', 'Acryrex CM-205', 1.05, 245, 225, 265, 75, 92, 0.076, 0.50, 8, 90, 4, '', 0, 'High-heat optical light guide'],
  ['PMMA', 'PMMA', 'Chi Mei', 'Acryrex CM-211', 1.05, 230, 215, 250, 65, 82, 0.076, 0.50, 7, 80, 4, '', 0, 'High-flow cosmetic & stationery'],
  ['PMMA', 'PMMA', 'Arkema', 'Altuglas V825T', 1.05, 245, 230, 265, 75, 94, 0.076, 0.50, 8, 90, 4, '', 0, 'Automotive signal lamp optics'],

  // 10. PE & PS / HIPS (10 grades)
  ['PE-HD', 'PE & PS', 'ExxonMobil', 'HD-6706', 0.78, 215, 190, 250, 30, 78, 0.110, 1.80, 5, 70, 1, '', 0, 'Narrow-MWD crate & tote HDPE'],
  ['PE-HD', 'PE & PS', 'ExxonMobil', 'HD-6908', 0.78, 220, 195, 255, 30, 80, 0.110, 1.85, 5, 70, 1, '', 0, 'Heavy-duty pallet & waste bin'],
  ['PE-LD', 'PE & PS', 'ExxonMobil', 'LD-200', 0.76, 190, 170, 230, 25, 68, 0.102, 2.00, 4, 65, 1, '', 0, 'Flexible snap lid & spout'],
  ['PE-HD', 'PE & PS', 'Dow', 'DMDA-8920', 0.78, 215, 190, 250, 30, 78, 0.110, 1.80, 5, 70, 1, '', 0, 'High-flow beverage closure HDPE'],
  ['PE-LLD', 'PE & PS', 'Dow', 'DOWLEX 2517', 0.77, 205, 185, 240, 28, 72, 0.105, 1.90, 5, 70, 1, '', 0, 'Tough houseware lid LLDPE'],
  ['PE-HD', 'PE & PS', 'LyondellBasell', 'Hostalen ACP 5831D', 0.78, 220, 195, 255, 35, 80, 0.110, 1.75, 5, 70, 1, '', 0, 'ESCR-resistant cap & closure'],
  ['GPPS', 'PE & PS', 'Chi Mei', 'Polyrex PG-33', 0.96, 205, 185, 240, 45, 78, 0.078, 0.45, 5, 75, 2, '', 0, 'Crystal Petri dish & display box'],
  ['HIPS', 'PE & PS', 'Chi Mei', 'Polyrex PH-88', 0.95, 210, 190, 245, 50, 80, 0.078, 0.50, 5, 75, 2, '', 0, 'High-impact TV back cover & toy'],
  ['HIPS', 'PE & PS', 'Chi Mei', 'Polyrex PH-888G', 0.95, 215, 195, 245, 55, 82, 0.078, 0.50, 5, 75, 2, '', 0, 'High-gloss appliance liner'],
  ['GPPS', 'PE & PS', 'INEOS Styrolution', 'PS 158K', 0.96, 215, 190, 245, 50, 82, 0.078, 0.45, 5, 75, 2, '', 0, 'Heat-resistant medical cuvette'],

  // 11. TPE / TPU / TPV Elastomers (10 grades)
  ['TPU', 'Elastomers', 'BASF', 'Elastollan C85A', 1.05, 205, 190, 220, 35, 65, 0.074, 0.90, 4, 90, 4, '', 0, 'Polyester 85 Shore A industrial seal'],
  ['TPU', 'Elastomers', 'BASF', 'Elastollan 1185A', 1.02, 205, 190, 220, 35, 65, 0.074, 0.95, 4, 90, 4, '', 0, 'Polyether hydrolysis-resistant cable boot'],
  ['TPU', 'Elastomers', 'BASF', 'Elastollan 1195A', 1.04, 215, 200, 230, 40, 72, 0.075, 0.85, 5, 95, 4, '', 0, '95 Shore A caster wheel & phone case'],
  ['TPU', 'Elastomers', 'Covestro', 'Desmopan 385S', 1.05, 208, 195, 222, 35, 68, 0.074, 0.90, 4, 90, 4, '', 0, 'Fast-demolding mechanical damper'],
  ['TPU', 'Elastomers', 'Covestro', 'Desmopan 9370A', 1.00, 195, 180, 210, 30, 60, 0.073, 1.10, 3, 85, 4, '', 0, 'Soft 70 Shore A wearable strap'],
  ['TPV', 'Elastomers', 'Celanese', 'Santoprene 101-73', 0.89, 200, 185, 225, 35, 70, 0.082, 1.60, 4, 80, 3, '', 0, '73 Shore A automotive weatherseal'],
  ['TPV', 'Elastomers', 'Celanese', 'Santoprene 101-87', 0.90, 205, 190, 230, 40, 75, 0.082, 1.50, 4, 80, 3, '', 0, '87 Shore A under-hood grommet'],
  ['TPE', 'Elastomers', 'KRAIBURG TPE', 'THERMOLAST K TF7STE', 0.95, 200, 180, 225, 35, 62, 0.078, 1.30, 3, 70, 2, '', 0, 'Soft-touch overmolding onto ABS/PC'],
  ['TPC', 'Elastomers', 'Celanese (DuPont)', 'Hytrel 4056', 1.02, 205, 190, 225, 40, 85, 0.084, 1.10, 5, 100, 3, '', 0, '40 Shore D flexible CVJ boot & spring'],
  ['TPC', 'Elastomers', 'Celanese (DuPont)', 'Hytrel 5556', 1.06, 230, 215, 250, 45, 102, 0.086, 1.35, 5, 105, 4, '', 0, '55 Shore D hydraulic hose & gear'],

  // 12. High-Temp Engineering Plastics: PPS / LCP / PEI / PEEK / PSU (11 grades)
  ['PPS', 'High-Temp', 'Polyplastics', 'Fortron 1140A6', 1.52, 315, 300, 335, 140, 215, 0.145, 0.25, 7, 140, 4, 'gf_short', 40, '40% GF EV water pump & IGBT frame'],
  ['PPS', 'High-Temp', 'Polyplastics', 'Fortron 6165A6', 1.78, 320, 305, 340, 145, 225, 0.165, 0.18, 8, 140, 4, 'gf_mineral', 65, '65% GF+Mineral ultra-dimensional valve'],
  ['LCP', 'High-Temp', 'Polyplastics', 'Vectra E130i', 1.48, 335, 325, 350, 100, 235, 0.155, 0.15, 5, 150, 4, 'gf_short', 30, '30% GF 0.3mm pitch SMT DDR/BGA socket'],
  ['LCP', 'High-Temp', 'Polyplastics', 'Vectra A130', 1.48, 300, 290, 315, 95, 215, 0.150, 0.15, 5, 150, 4, 'gf_short', 30, '30% GF camera VCM & micro-connector'],
  ['PPS', 'High-Temp', 'Toray', 'Torelina A504X90', 1.52, 315, 300, 335, 140, 215, 0.145, 0.25, 7, 140, 4, 'gf_short', 40, '40% GF high-toughness busbar holder'],
  ['PPS', 'High-Temp', 'Toray', 'Torelina A673M', 1.75, 318, 305, 338, 145, 222, 0.162, 0.20, 8, 140, 4, 'gf_mineral', 65, 'Low-flash precision thermostat housing'],
  ['PEI', 'High-Temp', 'SABIC', 'Ultem 1000', 1.15, 365, 345, 395, 150, 195, 0.082, 0.65, 9, 150, 5, '', 0, 'Unfilled autoclavable medical & aero'],
  ['PEI', 'High-Temp', 'SABIC', 'Ultem 2300', 1.38, 375, 355, 400, 160, 205, 0.105, 0.25, 10, 150, 5, 'gf_short', 30, '30% GF IC burn-in socket & optical'],
  ['PEEK', 'High-Temp', 'Victrex', 'PEEK 450G', 1.18, 375, 360, 395, 180, 240, 0.112, 1.20, 8, 150, 4, '', 0, 'Unfilled aerospace & semiconductor'],
  ['PEEK', 'High-Temp', 'Victrex', 'PEEK 450CA30', 1.28, 385, 370, 405, 190, 255, 0.158, 0.20, 10, 150, 4, 'cf_short', 30, '30% CF ultra-stiff pump & wafer carrier'],
  ['PSU', 'High-Temp', 'Syensqo (Solvay)', 'Udel P-1700', 1.12, 350, 335, 375, 140, 170, 0.080, 0.70, 8, 150, 4, '', 0, 'Hot-water manifold & membrane housing'],

  // 13. Rigid PVC-U (4 grades)
  ['PVC-U', 'PVC-U', 'Avient (Geon)', 'Geon M3800', 1.26, 190, 175, 205, 40, 65, 0.070, 0.40, 4, 70, 1.5, '', 0, 'High-flow rigid PVC-U electrical junction box'],
  ['PVC-U', 'PVC-U', 'Shin-Etsu', 'Ryuron IR-400', 1.27, 188, 175, 205, 40, 65, 0.070, 0.40, 4, 70, 1.5, '', 0, 'Injection-grade rigid PVC-U pipe & valve fitting'],
  ['PVC-U', 'PVC-U', 'Formosa', 'Formolon C-15', 1.26, 190, 175, 205, 38, 64, 0.070, 0.42, 4, 70, 1.5, '', 0, 'UL94 V-0 rigid conduit & industrial fitting'],
  ['PVC-U', 'PVC-U', 'Westlake', 'PVC 7054', 1.27, 186, 175, 202, 38, 64, 0.070, 0.40, 3.5, 70, 1.5, '', 0, 'Potable-water rigid PVC-U pressure elbow'],
]

export const COMMERCIAL_POLYMERS: CommercialPolymerSpec[] = RAW_POLYMERS.map((row, idx) => ({
  id: `cat-poly-${idx + 1}`,
  abbreviation: row[0],
  family: row[1],
  supplier: row[2],
  grade: row[3],
  melt_density: row[4],
  recommend_melt_temperature: row[5],
  min_melt_temperature: row[6],
  max_melt_temperature: row[7],
  recommend_mold_temperature: row[8],
  ejection_temperature: row[9],
  thermal_diffusivity: row[10],
  shrinkage_percent: row[11],
  recommend_back_pressure: row[12],
  drying_temp_c: row[13],
  drying_time_h: row[14],
  filler: row[15] || undefined,
  filler_percentage: row[16] > 0 ? row[16] : undefined,
  application: row[17],
}))

export const COMMERCIAL_POLYMER_FAMILIES: string[] = Array.from(
  new Set(COMMERCIAL_POLYMERS.map((p) => p.family)),
)

function inferPolymerPhysics(
  abbrRaw: string,
  fillerCode?: string,
): {
  normalizedAbbr: string
  crystallinity: NonNullable<PolymerAsset['crystallinity']>
  shearSpeedMmS: number
  maxShearRate: number
  thermalSensitivity: NonNullable<PolymerAsset['thermal_sensitivity']>
} {
  const ab = abbrRaw.trim().toUpperCase()
  const hasGf = Boolean(fillerCode && fillerCode.toLowerCase().startsWith('gf')) || ab.includes('GF')
  const gfEligible = ab === 'PA6' || ab === 'PA66' || ab === 'PBT' || ab === 'PET'
  const normalizedAbbr = hasGf && gfEligible && !ab.includes('GF') ? `${ab}+GF` : abbrRaw

  if (ab.includes('PVC')) {
    return {
      normalizedAbbr,
      crystallinity: 'amorphous',
      shearSpeedMmS: 180,
      maxShearRate: 20000,
      thermalSensitivity: 'high',
    }
  }
  if (ab.includes('POM')) {
    return {
      normalizedAbbr,
      crystallinity: 'crystalline',
      shearSpeedMmS: 200,
      maxShearRate: 30000,
      thermalSensitivity: 'high',
    }
  }
  if (ab.includes('LCP')) {
    return { normalizedAbbr, crystallinity: 'liquid_crystal', shearSpeedMmS: 300, maxShearRate: 50000, thermalSensitivity: 'low' }
  }
  if (ab.includes('TPU') || ab.includes('TPE') || ab.includes('TPV') || ab.includes('TPC')) {
    return { normalizedAbbr, crystallinity: 'elastomer', shearSpeedMmS: 250, maxShearRate: 30000, thermalSensitivity: 'medium' }
  }
  if (ab.includes('PEEK') || ab.includes('PEI') || ab.includes('PSU')) {
    return {
      normalizedAbbr,
      crystallinity: ab.includes('PEEK') ? 'semi_crystalline' : 'amorphous',
      shearSpeedMmS: 250,
      maxShearRate: 35000,
      thermalSensitivity: 'medium',
    }
  }
  if (ab.includes('PMMA') || (ab.includes('PC') && !ab.includes('ABS') && !ab.includes('PBT') && !ab.includes('ASA'))) {
    return { normalizedAbbr, crystallinity: 'amorphous', shearSpeedMmS: 250, maxShearRate: 35000, thermalSensitivity: 'medium' }
  }
  if (ab.includes('PC+ABS') || ab.includes('PC+PBT') || ab.includes('PC+ASA') || ab.includes('PPS')) {
    return {
      normalizedAbbr,
      crystallinity: ab.includes('PPS') ? 'semi_crystalline' : 'amorphous',
      shearSpeedMmS: 300,
      maxShearRate: 40000,
      thermalSensitivity: 'medium',
    }
  }
  if (ab.startsWith('PA66') || ab.startsWith('PPA') || ab.startsWith('PET')) {
    return {
      normalizedAbbr,
      crystallinity: 'semi_crystalline',
      shearSpeedMmS: hasGf ? 300 : 350,
      maxShearRate: 55000,
      thermalSensitivity: 'medium',
    }
  }
  if (ab.startsWith('PA') || ab.includes('PBT')) {
    return {
      normalizedAbbr,
      crystallinity: 'semi_crystalline',
      shearSpeedMmS: hasGf ? (ab.includes('PBT') ? 300 : 350) : 400,
      maxShearRate: 60000,
      thermalSensitivity: 'medium',
    }
  }
  if (ab.startsWith('PE') || ab.includes('HDPE') || ab.includes('LDPE')) {
    return { normalizedAbbr, crystallinity: 'semi_crystalline', shearSpeedMmS: 550, maxShearRate: 100000, thermalSensitivity: 'low' }
  }
  if (ab.startsWith('PP')) {
    return { normalizedAbbr, crystallinity: 'semi_crystalline', shearSpeedMmS: 500, maxShearRate: 100000, thermalSensitivity: 'low' }
  }
  if (ab.includes('PS')) {
    return { normalizedAbbr, crystallinity: 'amorphous', shearSpeedMmS: 400, maxShearRate: 50000, thermalSensitivity: 'low' }
  }
  return { normalizedAbbr, crystallinity: 'amorphous', shearSpeedMmS: 350, maxShearRate: 40000, thermalSensitivity: 'medium' }
}

export function toPolymerAsset(spec: CommercialPolymerSpec): PolymerAsset {
  const inferred = inferPolymerPhysics(spec.abbreviation, spec.filler)
  return {
    id: `poly-${spec.abbreviation.toLowerCase().replace(/[^a-z0-9]/g, '')}-${Date.now()}`,
    isPreset: false,
    polymer_abbreviation: inferred.normalizedAbbr,
    polymer_trademark: `${spec.supplier} ${spec.grade}`,
    crystallinity: inferred.crystallinity,
    thermal_sensitivity: inferred.thermalSensitivity,
    melt_density: spec.melt_density,
    solid_density: Number((spec.melt_density * 1.13).toFixed(2)),
    recommend_melt_temperature: spec.recommend_melt_temperature,
    min_melt_temperature: spec.min_melt_temperature,
    max_melt_temperature: spec.max_melt_temperature,
    recommend_mold_temperature: spec.recommend_mold_temperature,
    recommend_shear_linear_speed: inferred.shearSpeedMmS,
    max_sheer_rate: inferred.maxShearRate,
    ejection_temperature: spec.ejection_temperature,
    thermal_diffusivity: spec.thermal_diffusivity,
    shrinkage_percent: spec.shrinkage_percent,
    recommend_back_pressure: spec.recommend_back_pressure,
    drying_temp_c: spec.drying_temp_c,
    drying_time_h: spec.drying_time_h,
    filler: spec.filler,
    filler_percentage: spec.filler_percentage,
    notes: spec.application,
    updatedAt: Date.now(),
  }
}
