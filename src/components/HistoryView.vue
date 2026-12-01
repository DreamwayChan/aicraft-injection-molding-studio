<script setup lang="ts">
import { computed } from 'vue'
import { ArrowUpRight, Clock, History, Trash2 } from 'lucide-vue-next'
import { deleteRun, loadRunIntoCockpit, studioState } from '../stores/studio'
import { DEFECT_BY_CODE } from '../data/defects'
import { useI18n } from '../i18n'
import type { RunRecord } from '../types/aicraft'

const { t, locale } = useI18n()

const groupedByJob = computed(() => {
  const map = new Map<string, RunRecord[]>()
  for (const r of studioState.runs) {
    const arr = map.get(r.jobId) || []
    arr.push(r)
    map.set(r.jobId, arr)
  }
  return Array.from(map.entries()).map(([jobId, items]) => ({
    jobId,
    items: items.sort((a, b) => b.createdAt - a.createdAt),
  }))
})

function quickVal(run: RunRecord, key: string): string {
  const hit = run.response.parameters.find((p) => p.key === key)
  if (hit && hit.value !== null && hit.value !== undefined) {
    return `${typeof hit.value === 'number' ? Number(hit.value.toFixed(1)) : hit.value}`
  }
  return '—'
}
</script>

<template>
  <div class="h-full overflow-y-auto pb-20 md:pb-6">
    <div class="max-w-5xl mx-auto p-4 space-y-4">
      <div>
        <h1 class="font-display text-lg font-bold text-[var(--hmi-text)] m-0">{{ t('historyTitle') }}</h1>
        <p class="text-xs text-[var(--hmi-text-muted)] mt-0.5 mb-0">{{ t('historySubtitle') }}</p>
      </div>

      <div
        v-if="studioState.runs.length === 0"
        class="hmi-panel p-10 text-center space-y-2"
      >
        <History class="w-8 h-8 text-[var(--hmi-text-soft)] mx-auto opacity-60" />
        <p class="text-xs text-[var(--hmi-text-muted)] m-0">{{ t('noHistory') }}</p>
      </div>

      <div v-else class="space-y-4">
        <div v-for="group in groupedByJob" :key="group.jobId" class="hmi-panel p-4 space-y-3">
          <div class="flex items-center justify-between border-b border-[var(--hmi-border)] pb-2">
            <div class="flex items-center gap-2">
              <span class="font-mono-num text-sm font-bold text-cyan-600 dark:text-cyan-400">
                {{ group.jobId }}
              </span>
              <span class="text-xs text-[var(--hmi-text-muted)]">
                · {{ group.items[0].moldLabel }}
              </span>
            </div>
            <span class="text-[11px] font-mono-num text-[var(--hmi-text-soft)]">
              {{ group.items.length }} {{ locale === 'zh' ? '条记录' : 'runs' }}
            </span>
          </div>

          <div class="space-y-2">
            <div
              v-for="run in group.items"
              :key="run.id"
              class="hmi-panel-inset p-3 flex flex-col md:flex-row md:items-center justify-between gap-3"
            >
              <div class="space-y-1.5 min-w-0">
                <div class="flex flex-wrap items-center gap-2">
                  <span
                    class="px-2 py-0.5 rounded text-[10.5px] font-mono-num font-bold uppercase"
                    :class="
                      run.mode === 'optimize'
                        ? 'bg-amber-500/15 text-amber-600 dark:text-amber-300 border border-amber-500/35'
                        : 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-300 border border-cyan-500/35'
                    "
                  >
                    {{ run.phase }} · R{{ run.round }}
                  </span>
                  <span class="text-xs font-medium text-[var(--hmi-text)]">
                    {{ run.polymerLabel }} · {{ run.machineLabel }}
                  </span>
                  <span class="inline-flex items-center gap-1 text-[11px] font-mono-num text-[var(--hmi-text-soft)]">
                    <Clock class="w-3 h-3" />
                    {{ new Date(run.createdAt).toLocaleString() }}
                  </span>
                </div>

                <!-- Defect chips if optimize -->
                <div v-if="run.defects && run.defects.length" class="flex flex-wrap gap-1.5">
                  <span
                    v-for="d in run.defects"
                    :key="d.desc"
                    class="px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/25 text-[10.5px] font-mono-num text-amber-600 dark:text-amber-300"
                  >
                    {{ locale === 'zh' ? DEFECT_BY_CODE[d.desc]?.zh || d.desc : DEFECT_BY_CODE[d.desc]?.en || d.desc }}
                    ({{ d.level }})
                  </span>
                </div>

                <!-- Key Telemetry Preview -->
                <div class="flex flex-wrap items-center gap-3 text-[11px] font-mono-num text-[var(--hmi-text-muted)]">
                  <span>NT: <strong class="text-[var(--hmi-text)]">{{ quickVal(run, 'NT') }}°C</strong></span>
                  <span>MEL: <strong class="text-amber-500">{{ quickVal(run, 'MEL') }}mm</strong></span>
                  <span>VPTL: <strong class="text-emerald-500">{{ quickVal(run, 'VPTL') }}mm</strong></span>
                  <span>IV1: <strong class="text-cyan-500">{{ quickVal(run, 'IV1') }}mm/s</strong></span>
                  <span>CT: <strong class="text-[var(--hmi-text)]">{{ quickVal(run, 'CT') }}s</strong></span>
                </div>
              </div>

              <div class="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  class="px-3 py-1.5 rounded-md bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/35 text-cyan-600 dark:text-cyan-300 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                  @click="loadRunIntoCockpit(run)"
                >
                  {{ t('loadIntoCockpit') }}
                  <ArrowUpRight class="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  class="p-1.5 rounded-md hover:bg-rose-500/10 text-[var(--hmi-text-soft)] hover:text-rose-400 cursor-pointer"
                  @click="deleteRun(run.id)"
                >
                  <Trash2 class="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
