<script setup lang="ts">
import { computed, reactive } from 'vue'
import { ArrowUpRight, ChevronDown, ChevronRight, ChevronsDownUp, ChevronsUpDown, Clock, History, Trash2 } from 'lucide-vue-next'
import { deleteRun, loadRunIntoCockpit, studioState } from '../stores/studio'
import { getDefectLabel } from '../data/defects'
import { useI18n } from '../i18n'
import type { RunRecord } from '../types/aicraft'

const { t, locale } = useI18n()

// Collapse all Job ID groups by default; user explicitly clicks to expand details.
const expandedJobs = reactive<Record<string, boolean>>({})

const groupedByJob = computed(() => {
  const map = new Map<string, RunRecord[]>()
  for (const r of studioState.runs) {
    const arr = map.get(r.jobId) || []
    arr.push(r)
    map.set(r.jobId, arr)
  }
  return Array.from(map.entries()).map(([jobId, items]) => {
    const sorted = items.sort((a, b) => b.createdAt - a.createdAt)
    return {
      jobId,
      latest: sorted[0],
      items: sorted,
    }
  })
})

const allExpanded = computed(
  () =>
    groupedByJob.value.length > 0 &&
    groupedByJob.value.every((group) => Boolean(expandedJobs[group.jobId])),
)

function isExpanded(jobId: string): boolean {
  return Boolean(expandedJobs[jobId])
}

function toggleJob(jobId: string) {
  expandedJobs[jobId] = !expandedJobs[jobId]
}

function toggleAllJobs() {
  const next = !allExpanded.value
  for (const group of groupedByJob.value) {
    expandedJobs[group.jobId] = next
  }
}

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
      <div class="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 class="font-display text-lg font-bold text-[var(--hmi-text)] m-0">{{ t('historyTitle') }}</h1>
          <p class="text-xs text-[var(--hmi-text-muted)] mt-0.5 mb-0">{{ t('historySubtitle') }}</p>
        </div>

        <button
          v-if="groupedByJob.length > 0"
          type="button"
          class="px-2.5 py-1.5 rounded-md border border-[var(--hmi-border)] hover:border-cyan-500/40 bg-[var(--hmi-surface-alt)] text-[11px] font-medium text-[var(--hmi-text-muted)] hover:text-[var(--hmi-text)] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
          @click="toggleAllJobs"
        >
          <ChevronsDownUp v-if="allExpanded" class="w-3.5 h-3.5 text-cyan-500" />
          <ChevronsUpDown v-else class="w-3.5 h-3.5 text-cyan-500" />
          {{ allExpanded ? t('collapseAllJobs') : t('expandAllJobs') }}
        </button>
      </div>

      <div
        v-if="studioState.runs.length === 0"
        class="hmi-panel p-10 text-center space-y-2"
      >
        <History class="w-8 h-8 text-[var(--hmi-text-soft)] mx-auto opacity-60" />
        <p class="text-xs text-[var(--hmi-text-muted)] m-0">{{ t('noHistory') }}</p>
      </div>

      <div v-else class="space-y-3">
        <div
          v-for="group in groupedByJob"
          :key="group.jobId"
          class="hmi-panel overflow-hidden transition-colors"
        >
          <!-- Collapsible Job Summary Header (default collapsed) -->
          <div
            role="button"
            tabindex="0"
            :aria-expanded="isExpanded(group.jobId)"
            class="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 cursor-pointer select-none hover:bg-cyan-500/[0.03] transition-colors"
            @click="toggleJob(group.jobId)"
            @keydown.enter.prevent="toggleJob(group.jobId)"
            @keydown.space.prevent="toggleJob(group.jobId)"
          >
            <div class="space-y-2 min-w-0 flex-1">
              <!-- Line 1: Chevron + Job ID + Mold + Run Count + Latest Phase + Timestamp -->
              <div class="flex flex-wrap items-center gap-2">
                <span
                  class="w-5 h-5 rounded flex items-center justify-center bg-[var(--hmi-surface-alt)] border border-[var(--hmi-border)] text-cyan-600 dark:text-cyan-400 shrink-0"
                >
                  <ChevronDown v-if="isExpanded(group.jobId)" class="w-3.5 h-3.5" />
                  <ChevronRight v-else class="w-3.5 h-3.5" />
                </span>

                <span class="font-mono-num text-sm font-bold text-cyan-600 dark:text-cyan-400">
                  {{ group.jobId }}
                </span>

                <span
                  class="px-2 py-0.5 rounded bg-[var(--hmi-surface-alt)] border border-[var(--hmi-border)] text-[10.5px] font-mono-num text-[var(--hmi-text-muted)]"
                >
                  {{ group.items.length }} {{ t('runsUnit') }}
                </span>

                <span
                  class="px-2 py-0.5 rounded text-[10.5px] font-mono-num font-bold uppercase"
                  :class="
                    group.latest.mode === 'optimize'
                      ? 'bg-amber-500/15 text-amber-600 dark:text-amber-300 border border-amber-500/35'
                      : 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-300 border border-cyan-500/35'
                  "
                >
                  {{ t('latestRoundTag') }} · {{ group.latest.phase }} · R{{ group.latest.round }}
                </span>

                <span class="text-xs font-medium text-[var(--hmi-text)] truncate">
                  {{ group.latest.moldLabel }}
                </span>

                <span class="text-xs text-[var(--hmi-text-muted)] truncate">
                  · {{ group.latest.polymerLabel }} · {{ group.latest.machineLabel }}
                </span>

                <span class="inline-flex items-center gap-1 text-[11px] font-mono-num text-[var(--hmi-text-soft)]">
                  <Clock class="w-3 h-3" />
                  {{ new Date(group.latest.createdAt).toLocaleString() }}
                </span>
              </div>

              <!-- Line 2: Compact Summary (Latest Telemetry + Latest Defects if any) -->
              <div class="pl-7 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] font-mono-num text-[var(--hmi-text-muted)]">
                <span>NT: <strong class="text-[var(--hmi-text)]">{{ quickVal(group.latest, 'NT') }}°C</strong></span>
                <span>MEL: <strong class="text-amber-500">{{ quickVal(group.latest, 'MEL') }}mm</strong></span>
                <span>VPTL: <strong class="text-emerald-500">{{ quickVal(group.latest, 'VPTL') }}mm</strong></span>
                <span>IV1: <strong class="text-cyan-500">{{ quickVal(group.latest, 'IV1') }}mm/s</strong></span>
                <span>CT: <strong class="text-[var(--hmi-text)]">{{ quickVal(group.latest, 'CT') }}s</strong></span>

                <template v-if="group.latest.defects && group.latest.defects.length">
                  <span class="text-[var(--hmi-border)]">|</span>
                  <span
                    v-for="d in group.latest.defects"
                    :key="d.desc"
                    class="px-1.5 py-0.5 rounded bg-amber-500/10 border border-amber-500/25 text-[10px] font-mono-num text-amber-600 dark:text-amber-300"
                  >
                    {{ getDefectLabel(d.desc, locale) }} ({{ d.level }})
                  </span>
                </template>
              </div>
            </div>

            <!-- Summary Quick Actions -->
            <div class="pl-7 lg:pl-0 flex items-center gap-2 shrink-0" @click.stop>
              <button
                type="button"
                class="px-2.5 py-1.5 rounded-md border border-[var(--hmi-border)] hover:border-cyan-500/40 bg-[var(--hmi-surface-alt)] text-[var(--hmi-text-muted)] hover:text-[var(--hmi-text)] text-xs font-medium inline-flex items-center gap-1 cursor-pointer transition-colors"
                @click="toggleJob(group.jobId)"
              >
                <span>{{ isExpanded(group.jobId) ? t('collapseDetails') : t('expandDetails') }}</span>
                <ChevronDown v-if="isExpanded(group.jobId)" class="w-3.5 h-3.5" />
                <ChevronRight v-else class="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                class="px-3 py-1.5 rounded-md bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/35 text-cyan-600 dark:text-cyan-300 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                @click="loadRunIntoCockpit(group.latest)"
              >
                {{ t('loadIntoCockpit') }}
                <ArrowUpRight class="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <!-- Expanded Run Details for this Job ID -->
          <div
            v-if="isExpanded(group.jobId)"
            class="px-4 pb-4 pt-3 border-t border-[var(--hmi-border)] bg-[var(--hmi-bg)]/30 space-y-2"
          >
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
                    {{ getDefectLabel(d.desc, locale) }}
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
