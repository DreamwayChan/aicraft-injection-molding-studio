import Dexie, { type EntityTable } from 'dexie'
import type { MachineAsset, MoldAsset, PolymerAsset, RunRecord } from '../types/aicraft'
import { PRESET_MACHINES, PRESET_MOLDS, PRESET_POLYMERS } from '../data/presets'

class AICraftStudioDB extends Dexie {
  machines!: EntityTable<MachineAsset, 'id'>
  molds!: EntityTable<MoldAsset, 'id'>
  polymers!: EntityTable<PolymerAsset, 'id'>
  runs!: EntityTable<RunRecord, 'id'>

  constructor() {
    super('aicraft_studio_v1')
    this.version(1).stores({
      machines: 'id, machine_serial_no, updatedAt',
      molds: 'id, mold_no, updatedAt',
      polymers: 'id, polymer_abbreviation, updatedAt',
      runs: 'id, jobId, createdAt, mode',
    })
  }
}

export const db = new AICraftStudioDB()

export async function ensureSeeded(): Promise<void> {
  const [mCount, moCount, pCount] = await Promise.all([
    db.machines.count(),
    db.molds.count(),
    db.polymers.count(),
  ])
  if (mCount === 0) {
    await db.machines.bulkPut(PRESET_MACHINES.map((x) => ({ ...x })))
  }
  if (moCount === 0) {
    await db.molds.bulkPut(PRESET_MOLDS.map((x) => ({ ...x })))
  }
  if (pCount === 0) {
    await db.polymers.bulkPut(PRESET_POLYMERS.map((x) => ({ ...x })))
  }
}

export async function restoreDefaultPresets(): Promise<void> {
  await Promise.all([
    db.machines.bulkPut(PRESET_MACHINES.map((x) => ({ ...x }))),
    db.molds.bulkPut(PRESET_MOLDS.map((x) => ({ ...x }))),
    db.polymers.bulkPut(PRESET_POLYMERS.map((x) => ({ ...x }))),
  ])
}

export interface WorkspaceBackupPayload {
  schema: 'aicraft-studio-backup-v1'
  exportedAt: string
  machines: MachineAsset[]
  molds: MoldAsset[]
  polymers: PolymerAsset[]
  runs: RunRecord[]
}

export async function exportWorkspaceJson(): Promise<string> {
  const [machines, molds, polymers, runs] = await Promise.all([
    db.machines.toArray(),
    db.molds.toArray(),
    db.polymers.toArray(),
    db.runs.orderBy('createdAt').reverse().toArray(),
  ])
  const payload: WorkspaceBackupPayload = {
    schema: 'aicraft-studio-backup-v1',
    exportedAt: new Date().toISOString(),
    machines,
    molds,
    polymers,
    runs,
  }
  return JSON.stringify(payload, null, 2)
}

export async function importWorkspaceJson(rawText: string): Promise<{
  machines: number
  molds: number
  polymers: number
  runs: number
}> {
  const parsed = JSON.parse(rawText) as Partial<WorkspaceBackupPayload>
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Invalid JSON backup file')
  }
  const machines = Array.isArray(parsed.machines) ? parsed.machines : []
  const molds = Array.isArray(parsed.molds) ? parsed.molds : []
  const polymers = Array.isArray(parsed.polymers) ? parsed.polymers : []
  const runs = Array.isArray(parsed.runs) ? parsed.runs : []

  if (machines.length) await db.machines.bulkPut(machines)
  if (molds.length) await db.molds.bulkPut(molds)
  if (polymers.length) await db.polymers.bulkPut(polymers)
  if (runs.length) await db.runs.bulkPut(runs)

  return {
    machines: machines.length,
    molds: molds.length,
    polymers: polymers.length,
    runs: runs.length,
  }
}
