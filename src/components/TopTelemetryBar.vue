<script setup lang="ts">
import { computed } from 'vue'
import {
  KeyRound,
  Languages,
  Moon,
  Sun,
  Zap,
} from 'lucide-vue-next'
import {
  activeMachine,
  activeMold,
  activePolymer,
  openKeyModal,
  setPressureUnit,
  studioState,
  toggleLocale,
  toggleTheme,
} from '../stores/studio'
import { useI18n } from '../i18n'

const { t, locale } = useI18n()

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

      <!-- Language Toggle -->
      <button
        type="button"
        class="h-7 px-2 rounded-md border border-[var(--hmi-border)] bg-[var(--hmi-surface-2)] hover:border-[var(--hmi-border-strong)] text-[11px] font-mono-num text-[var(--hmi-text-muted)] hover:text-[var(--hmi-text)] flex items-center gap-1 cursor-pointer"
        :title="locale === 'zh' ? 'Switch to English' : '切换中文'"
        @click="toggleLocale"
      >
        <Languages class="w-3.5 h-3.5" />
        <span>{{ locale === 'zh' ? 'EN' : '中文' }}</span>
      </button>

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
