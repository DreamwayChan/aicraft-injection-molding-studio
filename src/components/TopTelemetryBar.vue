<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import {
  ChevronDown,
  Globe,
  KeyRound,
  Moon,
  Sun,
  Zap,
} from 'lucide-vue-next'
import {
  activeMachine,
  activeMold,
  activePolymer,
  openKeyModal,
  selectLocale,
  setPressureUnit,
  studioState,
  toggleTheme,
} from '../stores/studio'
import { SUPPORTED_LOCALES, useI18n } from '../i18n'
import { GITHUB_STUDIO_URL } from '../constants/links'
import { trackStudioEvent } from '../services/analytics'
import GithubIcon from './GithubIcon.vue'
import type { Locale } from '../types/aicraft'

const { t, locale } = useI18n()
const langMenuOpen = ref(false)
const langMenuEl = ref<HTMLElement | null>(null)

const currentLangShort = computed(
  () => SUPPORTED_LOCALES.find((l) => l.code === locale.value)?.short || 'EN',
)

function chooseLang(code: Locale) {
  selectLocale(code)
  langMenuOpen.value = false
}

function handleOutsideClick(e: MouseEvent) {
  if (langMenuEl.value && !langMenuEl.value.contains(e.target as Node)) {
    langMenuOpen.value = false
  }
}

onMounted(() => document.addEventListener('click', handleOutsideClick))
onBeforeUnmount(() => document.removeEventListener('click', handleOutsideClick))

const statusDotClass = computed(() => {
  if (studioState.keyStatus?.valid) {
    return studioState.keyStatus.quota_remaining > 0
      ? 'bg-emerald-400 led-pulse'
      : 'bg-rose-500'
  }
  if (studioState.apiKey && studioState.keyError) return 'bg-rose-500'
  return 'bg-amber-400'
})

const statusLabel = computed(() => {
  if (studioState.keyStatus?.valid) {
    if (studioState.keyStatus.quota_remaining <= 0) return t('statusExpired')
    return `${studioState.keyStatus.quota_remaining}/${studioState.keyStatus.quota_limit}`
  }
  if (studioState.apiKey && studioState.keyError) return t('statusInvalid')
  return t('statusDemo')
})

const currentStep = computed(() => {
  if (!studioState.currentRun) return 1
  return studioState.currentRun.mode === 'optimize' ? 3 : 2
})
</script>

<template>
  <header
    class="no-print h-13 shrink-0 border-b border-[var(--hmi-border)] bg-[var(--hmi-surface)]/95 backdrop-blur px-3 sm:px-4 flex items-center justify-between gap-2 z-30"
  >
    <!-- Brand + Active Asset Capsules -->
    <div class="flex items-center gap-3 min-w-0">
      <div class="flex items-center gap-2 shrink-0">
        <div
          class="w-7 h-7 rounded-md bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-sm shadow-cyan-500/20"
        >
          <Zap class="w-4 h-4 text-white" />
        </div>
        <div class="leading-tight">
          <div class="font-display font-bold text-sm tracking-tight text-[var(--hmi-text)]">
            AICraft <span class="text-cyan-500">Studio</span>
          </div>
          <div class="text-[9.5px] font-mono-num tracking-widest text-[var(--hmi-text-soft)] hidden sm:block">
            {{ t('brandSubtitle') }}
          </div>
        </div>
      </div>

      <!-- Active Asset Readout Capsules (Desktop) -->
      <div class="hidden xl:flex items-center gap-1.5 pl-3 border-l border-[var(--hmi-border)] text-[11px] font-mono-num">
        <span class="px-2 py-0.5 rounded bg-[var(--hmi-surface-2)] border border-[var(--hmi-border)] text-[var(--hmi-text-muted)]">
          {{ activeMachine?.machine_clamp_force_ton ?? '?' }}T · Ø{{ activeMachine?.injector_screw_diameter_mm ?? '?' }}
        </span>
        <span class="px-2 py-0.5 rounded bg-[var(--hmi-surface-2)] border border-[var(--hmi-border)] text-cyan-600 dark:text-cyan-400 font-semibold">
          {{ activePolymer?.polymer_abbreviation ?? '?' }}
        </span>
        <span class="px-2 py-0.5 rounded bg-[var(--hmi-surface-2)] border border-[var(--hmi-border)] text-[var(--hmi-text)] max-w-[190px] truncate">
          {{ activeMold?.mold_no ?? '?' }} · {{ activeMold?.product_ave_thickness ?? '?' }}mm
        </span>
      </div>
    </div>

    <!-- Center Flow Stepper -->
    <div class="hidden md:flex items-center gap-1.5 text-[11px] font-mono-num">
      <span
        class="px-2 py-0.5 rounded"
        :class="currentStep >= 1 ? 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-300 font-semibold' : 'text-[var(--hmi-text-soft)]'"
      >
        01 {{ t('step1') }}
      </span>
      <span class="text-[var(--hmi-text-soft)]">→</span>
      <span
        class="px-2 py-0.5 rounded"
        :class="currentStep >= 2 ? 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-300 font-semibold' : 'text-[var(--hmi-text-soft)]'"
      >
        02 {{ t('step2') }}
      </span>
      <span class="text-[var(--hmi-text-soft)]">→</span>
      <span
        class="px-2 py-0.5 rounded"
        :class="currentStep >= 3 ? 'bg-amber-500/15 text-amber-600 dark:text-amber-300 font-semibold' : 'text-[var(--hmi-text-soft)]'"
      >
        03 {{ t('step3') }}
      </span>
    </div>

    <!-- Right Controls: Key/Quota Pill, Unit Toggle, Lang, Theme -->
    <div class="flex items-center gap-1.5 shrink-0">
      <!-- API Key & Quota Status Pill -->
      <button
        type="button"
        class="flex items-center gap-2 px-2.5 py-1 rounded-md border text-xs font-mono-num transition-all cursor-pointer"
        :class="
          studioState.keyStatus?.valid && studioState.keyStatus.quota_remaining > 0
            ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-600 dark:text-emerald-300 hover:bg-emerald-500/15'
            : 'bg-amber-500/10 border-amber-500/35 text-amber-600 dark:text-amber-300 hover:bg-amber-500/15'
        "
        @click="openKeyModal(studioState.apiKey ? 'key' : 'claim')"
      >
        <span class="w-2 h-2 rounded-full" :class="statusDotClass"></span>
        <KeyRound class="w-3.5 h-3.5" />
        <span class="font-semibold">{{ statusLabel }}</span>
        <span
          v-if="studioState.keyStatus?.valid"
          class="hidden sm:inline text-[10px] uppercase opacity-75"
        >
          {{ studioState.keyStatus.plan }}
        </span>
      </button>

      <!-- Pressure Unit Quick Toggle -->
      <div class="hidden sm:flex items-center p-0.5 rounded-md bg-[var(--hmi-surface-2)] border border-[var(--hmi-border)] text-[11px] font-mono-num">
        <button
          type="button"
          class="px-1.5 py-0.5 rounded cursor-pointer transition-colors"
          :class="studioState.pressureUnit === 'MPa' ? 'bg-cyan-500/20 text-cyan-600 dark:text-cyan-300 font-bold' : 'text-[var(--hmi-text-soft)]'"
          @click="setPressureUnit('MPa')"
        >
          MPa
        </button>
        <button
          type="button"
          class="px-1.5 py-0.5 rounded cursor-pointer transition-colors"
          :class="studioState.pressureUnit === 'bar' ? 'bg-cyan-500/20 text-cyan-600 dark:text-cyan-300 font-bold' : 'text-[var(--hmi-text-soft)]'"
          @click="setPressureUnit('bar')"
        >
          bar
        </button>
      </div>

      <!-- 6-Language Dropdown -->
      <div ref="langMenuEl" class="relative">
        <button
          type="button"
          class="h-7 px-2 rounded-md border border-[var(--hmi-border)] bg-[var(--hmi-surface-2)] hover:border-[var(--hmi-border-strong)] text-[11px] font-mono-num text-[var(--hmi-text-muted)] hover:text-[var(--hmi-text)] flex items-center gap-1 cursor-pointer"
          @click.stop="langMenuOpen = !langMenuOpen"
        >
          <Globe class="w-3.5 h-3.5 text-cyan-500" />
          <span>{{ currentLangShort }}</span>
          <ChevronDown class="w-3 h-3 opacity-70 transition-transform" :class="langMenuOpen ? 'rotate-180' : ''" />
        </button>

        <div
          v-if="langMenuOpen"
          class="absolute right-0 mt-1.5 w-36 rounded-lg border border-[var(--hmi-border-strong)] bg-[var(--hmi-surface)] shadow-xl p-1 z-50"
        >
          <button
            v-for="item in SUPPORTED_LOCALES"
            :key="item.code"
            type="button"
            class="w-full text-left px-2.5 py-1.5 rounded-md text-xs flex items-center justify-between transition-colors cursor-pointer"
            :class="
              locale === item.code
                ? 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-300 font-semibold'
                : 'text-[var(--hmi-text-muted)] hover:bg-black/5 dark:hover:bg-white/5 hover:text-[var(--hmi-text)]'
            "
            @click="chooseLang(item.code)"
          >
            <span>{{ item.label }}</span>
            <span class="font-mono-num text-[10px] opacity-65 uppercase">{{ item.code }}</span>
          </button>
        </div>
      </div>

      <!-- Open-Source GitHub Repository -->
      <a
        :href="GITHUB_STUDIO_URL"
        target="_blank"
        rel="noopener noreferrer"
        class="h-7 px-2 rounded-md border border-[var(--hmi-border)] bg-[var(--hmi-surface-2)] hover:border-cyan-500/50 text-[11px] font-mono-num text-[var(--hmi-text-muted)] hover:text-[var(--hmi-text)] inline-flex items-center gap-1.5 transition-colors"
        :title="t('githubTooltip')"
        aria-label="GitHub Repository"
        @click="trackStudioEvent('studio_github_click', { location: 'topbar' })"
      >
        <GithubIcon class="w-3.5 h-3.5 shrink-0" />
        <span class="hidden sm:inline font-medium">GitHub</span>
      </a>

      <!-- Theme Toggle -->
      <button
        type="button"
        class="h-7 w-7 rounded-md border border-[var(--hmi-border)] bg-[var(--hmi-surface-2)] hover:border-[var(--hmi-border-strong)] text-[var(--hmi-text-muted)] hover:text-[var(--hmi-text)] flex items-center justify-center cursor-pointer"
        :title="studioState.theme === 'dark' ? 'Blueprint Light Mode' : 'Dark HMI Mode'"
        @click="toggleTheme"
      >
        <Sun v-if="studioState.theme === 'dark'" class="w-3.5 h-3.5 text-amber-400" />
        <Moon v-else class="w-3.5 h-3.5 text-slate-600" />
      </button>
    </div>
  </header>
</template>
