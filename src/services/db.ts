import Dexie, { type EntityTable } from 'dexie'
import { toRaw } from 'vue'
import type { MachineAsset, MoldAsset, PolymerAsset, RunRecord } from '../types/aicraft'
import { PRESET_MACHINES, PRESET_MOLDS, PRESET_POLYMERS } from '../data/presets'

/**
 * Recursively unwraps Vue 3 reactive Proxies and strips non-cloneable values
 * (functions, symbols, undefined, and NaN from cleared v-model.number inputs)
 * so IndexedDB IDBObjectStore.put / bulkPut never throws DataCloneError.
 */
export function toStorable<T>(input: T): T {
  const seen = new WeakMap<object, unknown>()

  function clean(val: unknown): unknown {
    if (val === null || val === undefined) return undefined
    const t = typeof val
    if (t === 'string' || t === 'boolean') return val
    if (t === 'number') return Number.isFinite(val as number) ? val : undefined
    if (t === 'function' || t === 'symbol') return undefined
    if (t === 'bigint') return Number(val)

    const raw = toRaw(val as object)
    if (raw instanceof Date) return new Date(raw.getTime())
    if (raw instanceof RegExp) return raw.source
    if (seen.has(raw)) return undefined

    if (Array.isArray(raw)) {
      const arr: unknown[] = []
      seen.set(raw, arr)
      for (const item of raw) {
        const cleaned = clean(item)
        if (cleaned !== undefined) {
          arr.push(cleaned)
        }
      }
      return arr
    }

    const out: Record<string, unknown> = {}
    seen.set(raw, out)
    for (const [k, v] of Object.entries(raw)) {
      const cleaned = clean(v)
      if (cleaned !== undefined) {
        out[k] = cleaned
      }
    }
    return out
  }

  const res = clean(input)
  return (res === undefined ? ({} as T) : (res as T))
}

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
    await db.machines.bulkPut(PRESET_MACHINES.map((x) => toStorable(x)))
  }
  if (moCount === 0) {
    await db.molds.bulkPut(PRESET_MOLDS.map((x) => toStorable(x)))
  }
  if (pCount === 0) {
    await db.polymers.bulkPut(PRESET_POLYMERS.map((x) => toStorable(x)))
  } else {
    for (const preset of PRESET_POLYMERS) {
      const existing = await db.polymers.get(preset.id)
      if (!existing) {
        await db.polymers.put(toStorable(preset))
      }
    }
  }
}

export async function restoreDefaultPresets(): Promise<void> {
  await Promise.all([
    db.machines.bulkPut(PRESET_MACHINES.map((x) => toStorable(x))),
    db.molds.bulkPut(PRESET_MOLDS.map((x) => toStorable(x))),
    db.polymers.bulkPut(PRESET_POLYMERS.map((x) => toStorable(x))),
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
  const machines = Array.isArray(parsed.machines) ? parsed.machines.map((x) => toStorable(x)) : []
  const molds = Array.isArray(parsed.molds) ? parsed.molds.map((x) => toStorable(x)) : []
  const polymers = Array.isArray(parsed.polymers) ? parsed.polymers.map((x) => toStorable(x)) : []
  const runs = Array.isArray(parsed.runs) ? parsed.runs.map((x) => toStorable(x)) : []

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
