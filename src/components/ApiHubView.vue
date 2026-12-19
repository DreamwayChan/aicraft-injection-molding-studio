<script setup lang="ts">
import { computed, ref } from 'vue'
import { Check, Copy, ExternalLink, KeyRound, RefreshCw, Terminal } from 'lucide-vue-next'
import { checkCurrentKey, openKeyModal, studioState } from '../stores/studio'
import { generateSnippets, normalizeBaseUrl } from '../services/api'
import { useI18n } from '../i18n'
import {
  GITHUB_MCP_URL,
  GITHUB_STUDIO_RELEASES_URL,
  GITHUB_STUDIO_URL,
} from '../constants/links'
import { trackStudioEvent } from '../services/analytics'
import GithubIcon from './GithubIcon.vue'

const { t } = useI18n()
const copiedKey = ref('')

const snippets = computed(() => {
  const run = studioState.currentRun
  return generateSnippets(
    studioState.apiBaseUrl,
    run?.mode ?? 'first_shot',
    run?.requestBody ?? {},
    studioState.apiKey || undefined,
  )
})

const pricingUrl = computed(() => `${normalizeBaseUrl(studioState.apiBaseUrl)}/#pricing`)

async function copyText(id: string, text: string) {
  try {
    await navigator.clipboard.writeText(text)
    copiedKey.value = id
    setTimeout(() => {
      copiedKey.value = ''
    }, 1800)
  } catch {
    // ignore
  }
}
</script>

<template>
  <div class="h-full overflow-y-auto pb-20 md:pb-6">
    <div class="max-w-5xl mx-auto p-4 space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 class="font-display text-lg font-bold text-[var(--hmi-text)] m-0">
            {{ t('apiHubTitle') }}
          </h1>
          <p class="text-xs text-[var(--hmi-text-muted)] mt-0.5 mb-0">
            {{ t('apiHubSub') }}
          </p>
        </div>
        <button
          type="button"
          class="px-3.5 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
          @click="openKeyModal(studioState.apiKey ? 'key' : 'claim')"
        >
          <KeyRound class="w-4 h-4" />
          {{ studioState.apiKey ? t('configureKey') : t('tryOwnMoldCta') }}
        </button>
      </div>

      <!-- Status Cards -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div class="hmi-panel p-4">
          <div class="text-[11px] font-mono-num uppercase text-[var(--hmi-text-soft)]">Connection</div>
          <div class="mt-1.5 flex items-center justify-between">
            <span class="font-display text-base font-bold text-[var(--hmi-text)]">
              {{ studioState.keyStatus?.valid ? t('statusConnected') : t('statusDemo') }}
            </span>
            <button
              v-if="studioState.apiKey"
              type="button"
              class="p-1.5 rounded border border-[var(--hmi-border)] text-[var(--hmi-text-muted)] hover:text-cyan-500 cursor-pointer"
              title="Refresh quota (0 credits)"
              @click="checkCurrentKey(false)"
            >
              <RefreshCw class="w-3.5 h-3.5" :class="studioState.verifyingKey ? 'animate-spin' : ''" />
            </button>
          </div>
          <div class="mt-1 text-[11px] font-mono-num text-[var(--hmi-text-soft)] truncate">
            {{ studioState.apiBaseUrl }}
          </div>
        </div>

        <div class="hmi-panel p-4">
          <div class="text-[11px] font-mono-num uppercase text-[var(--hmi-text-soft)]">Quota Balance</div>
          <div class="mt-1.5 font-mono-num text-xl font-bold text-cyan-500">
            {{ studioState.keyStatus ? `${studioState.keyStatus.quota_remaining} / ${studioState.keyStatus.quota_limit}` : '—' }}
          </div>
          <div class="mt-1 text-[11px] text-[var(--hmi-text-soft)]">
            {{ studioState.keyStatus ? `Plan: ${studioState.keyStatus.plan.toUpperCase()}` : 'Free 30-call trial available' }}
          </div>
        </div>

        <div class="hmi-panel p-4 flex flex-col justify-between">
          <div>
            <div class="text-[11px] font-mono-num uppercase text-[var(--hmi-text-soft)]">Production Plan</div>
            <div class="mt-1 font-display text-sm font-bold text-[var(--hmi-text)]">Starter · $19/mo (1,000 calls)</div>
          </div>
          <a
            :href="pricingUrl"
            target="_blank"
            rel="noopener"
            class="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-cyan-500 hover:underline"
          >
            {{ t('upgradeBtn') }}
            <ExternalLink class="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      <!-- Open-Source & Self-Host Strip -->
      <div class="hmi-panel p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="flex items-start gap-3">
          <div class="w-9 h-9 rounded-lg bg-slate-900 dark:bg-white/10 text-white flex items-center justify-center shrink-0">
            <GithubIcon class="w-5 h-5" />
          </div>
          <div>
            <div class="font-display text-sm font-bold text-[var(--hmi-text)]">
              {{ t('openSourceCardTitle') }}
            </div>
            <p class="text-xs text-[var(--hmi-text-muted)] mt-0.5 mb-0">
              {{ t('openSourceCardDesc') }}
            </p>
          </div>
        </div>
        <div class="flex flex-wrap items-center gap-2 shrink-0">
          <a
            :href="GITHUB_STUDIO_URL"
            target="_blank"
            rel="noopener noreferrer"
            class="px-3 py-1.5 rounded-md border border-[var(--hmi-border-strong)] bg-[var(--hmi-surface-2)] hover:border-cyan-500/50 text-xs font-mono-num font-semibold text-[var(--hmi-text)] inline-flex items-center gap-1.5 transition-colors"
            @click="trackStudioEvent('studio_github_click', { location: 'api_hub_studio' })"
          >
            <GithubIcon class="w-3.5 h-3.5" />
            <span>aicraft-industrial/aicraft-injection-molding-studio</span>
            <ExternalLink class="w-3 h-3 opacity-70" />
          </a>
          <a
            :href="GITHUB_STUDIO_RELEASES_URL"
            target="_blank"
            rel="noopener noreferrer"
            class="px-2.5 py-1.5 rounded-md border border-[var(--hmi-border)] hover:border-cyan-500/50 text-xs text-[var(--hmi-text-muted)] hover:text-[var(--hmi-text)] inline-flex items-center gap-1 transition-colors"
            @click="trackStudioEvent('studio_github_click', { location: 'api_hub_releases' })"
          >
            <span>{{ t('portableHtmlLink') }}</span>
            <ExternalLink class="w-3 h-3 opacity-70" />
          </a>
          <a
            :href="GITHUB_MCP_URL"
            target="_blank"
            rel="noopener noreferrer"
            class="px-2.5 py-1.5 rounded-md border border-[var(--hmi-border)] hover:border-cyan-500/50 text-xs text-[var(--hmi-text-muted)] hover:text-[var(--hmi-text)] inline-flex items-center gap-1 transition-colors"
            @click="trackStudioEvent('studio_github_click', { location: 'api_hub_mcp' })"
          >
            <span>MCP Server</span>
            <ExternalLink class="w-3 h-3 opacity-70" />
          </a>
        </div>
      </div>

      <!-- Ready-to-run Code Blocks -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
        <div class="hmi-panel p-4 space-y-2">
          <div class="flex items-center justify-between">
            <span class="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--hmi-text)]">
              <Terminal class="w-3.5 h-3.5 text-cyan-500" />
              cURL ({{ snippets.endpoint }})
            </span>
            <button
              type="button"
              class="px-2 py-1 rounded border border-[var(--hmi-border)] text-[11px] inline-flex items-center gap-1 cursor-pointer"
              @click="copyText('curl', snippets.curl)"
            >
              <Check v-if="copiedKey === 'curl'" class="w-3 h-3 text-emerald-500" />
              <Copy v-else class="w-3 h-3" />
              {{ copiedKey === 'curl' ? t('copySuccess') : t('copyBtn') }}
            </button>
          </div>
          <pre class="m-0 p-3 rounded-lg bg-slate-950 text-slate-100 text-[11.5px] font-mono-num overflow-x-auto max-h-64"><code>{{ snippets.curl }}</code></pre>
        </div>

        <div class="hmi-panel p-4 space-y-2">
          <div class="flex items-center justify-between">
            <span class="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--hmi-text)]">
              <Terminal class="w-3.5 h-3.5 text-amber-500" />
              MCP Config (Claude / Cursor / Glama)
            </span>
            <button
              type="button"
              class="px-2 py-1 rounded border border-[var(--hmi-border)] text-[11px] inline-flex items-center gap-1 cursor-pointer"
              @click="copyText('mcp', snippets.mcp)"
            >
              <Check v-if="copiedKey === 'mcp'" class="w-3 h-3 text-emerald-500" />
              <Copy v-else class="w-3 h-3" />
              {{ copiedKey === 'mcp' ? t('copySuccess') : t('copyBtn') }}
            </button>
          </div>
          <pre class="m-0 p-3 rounded-lg bg-slate-950 text-slate-100 text-[11.5px] font-mono-num overflow-x-auto max-h-64"><code>{{ snippets.mcp }}</code></pre>
        </div>
      </div>
    </div>
  </div>
</template>
