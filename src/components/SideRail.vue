<script setup lang="ts">
import { Code2, Database, Gauge, History } from 'lucide-vue-next'
import type { NavTab } from '../types/aicraft'
import { setActiveTab, studioState } from '../stores/studio'
import { useI18n } from '../i18n'

const { t } = useI18n()

const items: { id: NavTab; icon: typeof Gauge; labelKey: 'navWorkbench' | 'navVault' | 'navHistory' | 'navApi' }[] = [
  { id: 'workbench', icon: Gauge, labelKey: 'navWorkbench' },
  { id: 'vault', icon: Database, labelKey: 'navVault' },
  { id: 'history', icon: History, labelKey: 'navHistory' },
  { id: 'api', icon: Code2, labelKey: 'navApi' },
]
</script>

<template>
  <!-- Desktop Left Icon Rail -->
  <aside
    class="no-print hidden md:flex flex-col items-center w-16 shrink-0 border-r border-[var(--hmi-border)] bg-[var(--hmi-surface)] py-3 gap-1.5 z-20"
  >
    <button
      v-for="item in items"
      :key="item.id"
      type="button"
      class="relative w-12 py-2 rounded-lg flex flex-col items-center justify-center gap-1 transition-all cursor-pointer group"
      :class="
        studioState.activeTab === item.id
          ? 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 border border-cyan-500/35'
          : 'text-[var(--hmi-text-soft)] hover:text-[var(--hmi-text)] hover:bg-black/5 dark:hover:bg-white/5 border border-transparent'
      "
      @click="setActiveTab(item.id)"
    >
      <component :is="item.icon" class="w-4 h-4" />
      <span class="text-[9.5px] font-medium leading-none tracking-tight">{{ t(item.labelKey) }}</span>
      <span
        v-if="item.id === 'history' && studioState.runs.length > 0"
        class="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-cyan-500 text-[9px] font-mono-num font-bold text-slate-950 flex items-center justify-center"
      >
        {{ studioState.runs.length }}
      </span>
    </button>

    <div class="mt-auto text-[9px] font-mono-num text-[var(--hmi-text-soft)] opacity-70">
      v1.0
    </div>
  </aside>

  <!-- Mobile Bottom Navigation -->
  <nav
    class="no-print md:hidden fixed bottom-0 inset-x-0 h-14 border-t border-[var(--hmi-border)] bg-[var(--hmi-surface)]/95 backdrop-blur grid grid-cols-4 z-40"
  >
    <button
      v-for="item in items"
      :key="item.id"
      type="button"
      class="flex flex-col items-center justify-center gap-0.5 cursor-pointer"
      :class="studioState.activeTab === item.id ? 'text-cyan-500' : 'text-[var(--hmi-text-soft)]'"
      @click="setActiveTab(item.id)"
    >
      <component :is="item.icon" class="w-4 h-4" />
      <span class="text-[10px] font-medium">{{ t(item.labelKey) }}</span>
    </button>
  </nav>
</template>
