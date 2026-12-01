<script setup lang="ts">
import { computed, ref } from 'vue'
import { Check, Code2, Copy, X } from 'lucide-vue-next'
import { studioState } from '../stores/studio'
import { generateSnippets } from '../services/api'
import { trackStudioEvent } from '../services/analytics'
import { useI18n } from '../i18n'

const { t } = useI18n()
type CodeTab = 'curl' | 'python' | 'json' | 'mcp'
const activeTab = ref<CodeTab>('curl')
const copied = ref(false)

const snippets = computed(() => {
  const run = studioState.currentRun
  const mode = run?.mode ?? 'first_shot'
  const payload = run?.requestBody ?? {}
  return generateSnippets(studioState.apiBaseUrl, mode, payload, studioState.apiKey || undefined)
})

const activeText = computed(() => snippets.value[activeTab.value])

async function copyCode() {
  try {
    await navigator.clipboard.writeText(activeText.value)
    trackStudioEvent('studio_code_export', { format: activeTab.value })
    copied.value = true
    setTimeout(() => {
      copied.value = false
    }, 1800)
  } catch {
    // ignore clipboard errors
  }
}
</script>

<template>
  <div
    v-if="studioState.apiDrawerOpen"
    class="no-print fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex justify-end"
    @click.self="studioState.apiDrawerOpen = false"
  >
    <div class="w-full max-w-2xl h-full bg-[var(--hmi-surface)] border-l border-[var(--hmi-border-strong)] flex flex-col shadow-2xl">
      <div class="px-5 py-4 border-b border-[var(--hmi-border)] flex items-center justify-between">
        <div class="flex items-center gap-2">
          <Code2 class="w-4 h-4 text-cyan-500" />
          <div>
            <h3 class="font-display text-sm font-bold text-[var(--hmi-text)] m-0">
              POST {{ snippets.endpoint }}
            </h3>
            <p class="text-[11px] text-[var(--hmi-text-soft)] m-0">
              Integrate this exact physical calculation into MES, Python, or AI Agents (MCP)
            </p>
          </div>
        </div>
        <button
          type="button"
          class="p-1.5 rounded-md hover:bg-black/5 dark:hover:bg-white/10 text-[var(--hmi-text-muted)] cursor-pointer"
          @click="studioState.apiDrawerOpen = false"
        >
          <X class="w-4 h-4" />
        </button>
      </div>

      <div class="px-5 pt-3 flex items-center justify-between gap-2">
        <div class="flex items-center gap-1 p-0.5 rounded-lg bg-[var(--hmi-surface-2)] border border-[var(--hmi-border)] text-xs font-mono-num">
          <button
            v-for="tab in (['curl', 'python', 'json', 'mcp'] as CodeTab[])"
            :key="tab"
            type="button"
            class="px-3 py-1 rounded-md uppercase cursor-pointer"
            :class="activeTab === tab ? 'bg-cyan-500/20 text-cyan-600 dark:text-cyan-300 font-bold' : 'text-[var(--hmi-text-muted)]'"
            @click="activeTab = tab"
          >
            {{ tab }}
          </button>
        </div>

        <button
          type="button"
          class="px-3 py-1.5 rounded-md border border-[var(--hmi-border-strong)] bg-[var(--hmi-surface-2)] hover:border-cyan-500/50 text-xs font-medium text-[var(--hmi-text)] inline-flex items-center gap-1.5 cursor-pointer"
          @click="copyCode"
        >
          <Check v-if="copied" class="w-3.5 h-3.5 text-emerald-500" />
          <Copy v-else class="w-3.5 h-3.5 text-cyan-500" />
          {{ copied ? t('copySuccess') : t('copyBtn') }}
        </button>
      </div>

      <div class="p-5 flex-1 overflow-auto">
        <pre class="m-0 p-4 rounded-lg bg-slate-950 text-slate-100 border border-slate-800 text-xs font-mono-num leading-relaxed overflow-x-auto"><code>{{ activeText }}</code></pre>
      </div>
    </div>
  </div>
</template>
