<script setup lang="ts">
import { onMounted } from 'vue'
import { initStudio, studioState } from './stores/studio'
import TopTelemetryBar from './components/TopTelemetryBar.vue'
import SideRail from './components/SideRail.vue'
import WorkbenchView from './components/WorkbenchView.vue'
import VaultView from './components/VaultView.vue'
import HistoryView from './components/HistoryView.vue'
import ApiHubView from './components/ApiHubView.vue'
import ApiKeyModal from './components/ApiKeyModal.vue'
import ApiCodeDrawer from './components/ApiCodeDrawer.vue'
import SetupSheetPrint from './components/SetupSheetPrint.vue'

onMounted(() => {
  void initStudio()
})
</script>

<template>
  <div class="h-screen w-screen overflow-hidden flex flex-col hmi-grid-bg">
    <TopTelemetryBar />

    <div class="no-print flex-1 min-h-0 flex">
      <SideRail />

      <main class="flex-1 min-w-0 min-h-0 overflow-hidden">
        <WorkbenchView v-if="studioState.activeTab === 'workbench'" />
        <VaultView v-else-if="studioState.activeTab === 'vault'" />
        <HistoryView v-else-if="studioState.activeTab === 'history'" />
        <ApiHubView v-else-if="studioState.activeTab === 'api'" />
      </main>
    </div>

    <!-- Global Overlays -->
    <ApiKeyModal />
    <ApiCodeDrawer />

    <!-- Dedicated A4 Print View -->
    <SetupSheetPrint />

    <!-- Toast Notification -->
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="translate-y-2 opacity-0"
      enter-to-class="translate-y-0 opacity-100"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="studioState.toastMessage"
        class="no-print fixed bottom-16 md:bottom-5 right-5 z-50 px-4 py-2.5 rounded-lg bg-slate-900 dark:bg-slate-100 text-slate-100 dark:text-slate-900 text-xs font-semibold shadow-xl border border-cyan-500/40"
      >
        {{ studioState.toastMessage }}
      </div>
    </Transition>
  </div>
</template>
