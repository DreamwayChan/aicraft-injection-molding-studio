<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { CheckCircle2, ExternalLink, KeyRound, ShieldCheck, Sparkles, X } from 'lucide-vue-next'
import {
  disconnectKey,
  saveAndVerifyKey,
  showToast,
  studioState,
} from '../stores/studio'
import { claimTrialKey, isSameOriginAsApi, normalizeBaseUrl } from '../services/api'
import { useI18n } from '../i18n'

const { t, locale } = useI18n()

const tab = ref<'key' | 'claim'>('key')
const keyInput = ref(studioState.apiKey)
const baseInput = ref(studioState.apiBaseUrl)
const emailInput = ref('')
const claiming = ref(false)
const claimError = ref('')
const claimedSuccess = ref(false)

watch(
  () => studioState.keyModalOpen,
  (open) => {
    if (open) {
      tab.value = studioState.keyModalInitialTab
      keyInput.value = studioState.apiKey
      baseInput.value = studioState.apiBaseUrl
      claimError.value = ''
      claimedSuccess.value = false
    }
  },
)

const canInlineClaim = computed(() => isSameOriginAsApi(baseInput.value))
const pricingUrl = computed(() => `${normalizeBaseUrl(baseInput.value)}/#pricing`)

async function handleVerifySave() {
  const ok = await saveAndVerifyKey(keyInput.value, baseInput.value)
  if (ok) {
    showToast(locale.value === 'zh' ? 'API Key 验证成功，已就绪' : 'API Key verified and ready')
    studioState.keyModalOpen = false
  }
}

async function handleInlineClaim() {
  if (!emailInput.value.trim()) return
  claiming.value = true
  claimError.value = ''
  try {
    const res = await claimTrialKey(baseInput.value, emailInput.value, locale.value)
    keyInput.value = res.api_key
    await saveAndVerifyKey(res.api_key, baseInput.value)
    claimedSuccess.value = true
    showToast(
      locale.value === 'zh'
        ? `已成功领取 30 次免费试用 Key 并自动激活！`
        : `30-call free trial key claimed & activated!`,
    )
    setTimeout(() => {
      studioState.keyModalOpen = false
    }, 900)
  } catch (err) {
    claimError.value = err instanceof Error ? err.message : 'Unable to issue trial key'
  } finally {
    claiming.value = false
  }
}

function handleDisconnect() {
  disconnectKey()
  keyInput.value = ''
  showToast(locale.value === 'zh' ? '已清除本地 API Key' : 'API Key disconnected')
}
</script>

<template>
  <div
    v-if="studioState.keyModalOpen"
    class="no-print fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4"
    @click.self="studioState.keyModalOpen = false"
  >
    <div
      role="dialog"
      aria-modal="true"
      class="hmi-panel w-full max-w-lg overflow-hidden shadow-2xl"
    >
      <!-- Header -->
      <div class="px-5 py-4 border-b border-[var(--hmi-border)] flex items-start justify-between gap-3">
        <div class="flex items-center gap-2.5">
          <div class="w-8 h-8 rounded-lg bg-cyan-500/15 border border-cyan-500/35 flex items-center justify-center text-cyan-500">
            <KeyRound class="w-4 h-4" />
          </div>
          <div>
            <h2 class="font-display text-base font-bold text-[var(--hmi-text)] m-0">
              {{ t('keyModalTitle') }}
            </h2>
            <p class="text-[11.5px] text-[var(--hmi-text-muted)] m-0">
              {{ t('keyModalSubtitle') }}
            </p>
          </div>
        </div>
        <button
          type="button"
          class="p-1 rounded hover:bg-black/5 dark:hover:bg-white/10 text-[var(--hmi-text-soft)] cursor-pointer"
          @click="studioState.keyModalOpen = false"
        >
          <X class="w-4 h-4" />
        </button>
      </div>

      <!-- Mode Tabs -->
      <div class="px-5 pt-4">
        <div class="grid grid-cols-2 gap-1 p-1 rounded-lg bg-[var(--hmi-surface-2)] border border-[var(--hmi-border)] text-xs font-semibold">
          <button
            type="button"
            class="py-1.5 rounded-md transition-colors cursor-pointer"
            :class="tab === 'key' ? 'bg-[var(--hmi-surface)] text-cyan-600 dark:text-cyan-400 shadow-xs' : 'text-[var(--hmi-text-muted)]'"
            @click="tab = 'key'"
          >
            {{ t('tabHaveKey') }}
          </button>
          <button
            type="button"
            class="py-1.5 rounded-md transition-colors cursor-pointer inline-flex items-center justify-center gap-1"
            :class="tab === 'claim' ? 'bg-[var(--hmi-surface)] text-amber-600 dark:text-amber-400 shadow-xs' : 'text-[var(--hmi-text-muted)]'"
            @click="tab = 'claim'"
          >
            <Sparkles class="w-3.5 h-3.5" />
            {{ t('tabClaimFree') }}
          </button>
        </div>
      </div>

      <!-- TAB 1: USE EXISTING API KEY -->
      <div v-if="tab === 'key'" class="p-5 space-y-3.5">
        <div
          v-if="studioState.keyStatus?.valid"
          class="rounded-lg border border-emerald-500/35 bg-emerald-500/10 p-3 flex items-center justify-between gap-2 text-xs"
        >
          <div class="flex items-center gap-2 text-emerald-600 dark:text-emerald-300">
            <CheckCircle2 class="w-4 h-4 shrink-0" />
            <div>
              <div class="font-bold">
                {{ studioState.keyStatus.plan.toUpperCase() }} · {{ studioState.keyStatus.quota_remaining }}/{{ studioState.keyStatus.quota_limit }} {{ t('quotaLeft') }}
              </div>
              <div class="text-[11px] opacity-80 font-mono-num">
                {{ studioState.keyStatus.email_masked || studioState.keyStatus.key_prefix }}
              </div>
            </div>
          </div>
          <button
            type="button"
            class="text-[11px] text-rose-400 hover:underline cursor-pointer"
            @click="handleDisconnect"
          >
            {{ t('clearKey') }}
          </button>
        </div>

        <label class="block">
          <span class="text-xs font-medium text-[var(--hmi-text-muted)]">{{ t('apiKeyLabel') }}</span>
          <input
            v-model="keyInput"
            type="password"
            class="hmi-input font-mono-num mt-1"
            :placeholder="t('apiKeyPlaceholder')"
            autocomplete="off"
          />
        </label>

        <label class="block">
          <span class="text-xs font-medium text-[var(--hmi-text-muted)]">{{ t('apiBaseLabel') }}</span>
          <input v-model="baseInput" type="url" class="hmi-input font-mono-num mt-1" />
        </label>

        <div
          v-if="studioState.keyError"
          class="rounded-md border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-500 dark:text-rose-300"
        >
          {{ studioState.keyError }}
        </div>

        <button
          type="button"
          :disabled="studioState.verifyingKey || !keyInput.trim()"
          class="w-full py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 disabled:opacity-45 text-slate-950 font-bold text-xs cursor-pointer transition-colors"
          @click="handleVerifySave"
        >
          {{ studioState.verifyingKey ? t('verifying') : t('verifyAndSave') }}
        </button>

        <!-- Upgrade Callout -->
        <div class="rounded-lg border border-[var(--hmi-border)] bg-[var(--hmi-surface-2)] p-3 flex items-center justify-between gap-3">
          <div class="text-[11.5px]">
            <div class="font-bold text-[var(--hmi-text)]">{{ t('upgradeBannerTitle') }}</div>
            <div class="text-[var(--hmi-text-muted)]">{{ t('upgradeBannerBody') }}</div>
          </div>
          <a
            :href="pricingUrl"
            target="_blank"
            rel="noopener"
            class="shrink-0 px-3 py-1.5 rounded-md bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold inline-flex items-center gap-1"
          >
            {{ t('upgradeBtn') }}
            <ExternalLink class="w-3 h-3" />
          </a>
        </div>
      </div>

      <!-- TAB 2: CLAIM 30-CALL FREE TRIAL KEY -->
      <div v-else class="p-5 space-y-3.5">
        <div class="rounded-lg border border-cyan-500/30 bg-cyan-500/10 p-3 flex items-start gap-2.5 text-xs text-[var(--hmi-text)]">
          <ShieldCheck class="w-4 h-4 text-cyan-500 shrink-0 mt-0.5" />
          <div>
            {{
              locale === 'zh'
                ? '免费领取 30 次完整物理引擎 API 额度（支持首模推荐与缺陷调优，免绑定信用卡，30 天有效）。'
                : 'Get 30 full physical-engine API calls (first-shot + defect tuning, no credit card required, valid for 30 days).'
            }}
          </div>
        </div>

        <template v-if="canInlineClaim">
          <label class="block">
            <span class="text-xs font-medium text-[var(--hmi-text-muted)]">{{ t('claimEmailLabel') }}</span>
            <input
              v-model="emailInput"
              type="email"
              class="hmi-input mt-1"
              :placeholder="t('claimEmailPlaceholder')"
              @keyup.enter="handleInlineClaim"
            />
          </label>

          <div
            v-if="claimError"
            class="rounded-md border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-500 dark:text-rose-300"
          >
            {{ claimError }}
          </div>

          <div
            v-if="claimedSuccess"
            class="rounded-md border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-500 dark:text-emerald-300 font-semibold"
          >
            {{ locale === 'zh' ? 'Key 已签发并自动填入保存！' : 'Trial key issued & activated!' }}
          </div>

          <button
            type="button"
            :disabled="claiming || !emailInput.trim()"
            class="w-full py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-45 text-slate-950 font-bold text-xs cursor-pointer"
            @click="handleInlineClaim"
          >
            {{ claiming ? t('claiming') : t('claimBtn') }}
          </button>
        </template>

        <template v-else>
          <p class="text-xs text-[var(--hmi-text-muted)] m-0 leading-relaxed pb-1">
            {{ t('claimExternalNote') }}
          </p>
          <div class="flex flex-col sm:flex-row gap-2 pt-1">
            <a
              :href="pricingUrl"
              target="_blank"
              rel="noopener"
              class="flex-1 py-2.5 px-4 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs inline-flex items-center justify-center gap-1.5"
            >
              {{ t('openPricingPage') }}
              <ExternalLink class="w-3.5 h-3.5" />
            </a>
            <button
              type="button"
              class="px-4 py-2.5 rounded-lg border border-[var(--hmi-border-strong)] text-xs font-semibold text-[var(--hmi-text)] cursor-pointer"
              @click="tab = 'key'"
            >
              {{ t('tabHaveKey') }}
            </button>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>
