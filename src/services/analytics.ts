import { currentLocale } from '../i18n'

export type StudioAnalyticsEvent =
  | 'studio_open'
  | 'studio_demo_switch'
  | 'studio_key_modal'
  | 'studio_code_export'
  | 'studio_print_sheet'
  | 'studio_github_click'

interface Attribution {
  source: string
  medium: string
  campaign: string
}

const ATTR_KEY = 'aicraft_studio_utm_v1'

/**
 * Privacy-first telemetry guard:
 * Only sends lightweight anonymous UI beacons when running on the official hosted
 * aicraft4injection.com origin (first-party, zero cookies, zero mold/parameter data).
 * Self-hosted Docker, localhost, GitHub Pages, and offline portable HTML emit ZERO telemetry.
 */
export function isHostedTelemetryActive(): boolean {
  if (typeof window === 'undefined') return false
  const host = window.location.hostname.toLowerCase()
  return host === 'aicraft4injection.com' || host.endsWith('.aicraft4injection.com')
}

export function captureAttribution(): Attribution {
  const empty: Attribution = { source: '', medium: '', campaign: '' }
  if (typeof window === 'undefined') return empty

  const params = new URLSearchParams(window.location.search)
  const src = (params.get('utm_source') || params.get('ref') || '').trim().slice(0, 64)
  const med = (params.get('utm_medium') || '').trim().slice(0, 64)
  const cmp = (params.get('utm_campaign') || '').trim().slice(0, 64)

  if (src || med || cmp) {
    const attr: Attribution = { source: src, medium: med, campaign: cmp }
    try {
      sessionStorage.setItem(ATTR_KEY, JSON.stringify(attr))
    } catch {
      // ignore storage restriction
    }
    return attr
  }

  try {
    const saved = sessionStorage.getItem(ATTR_KEY)
    if (saved) {
      const parsed = JSON.parse(saved) as Partial<Attribution>
      return {
        source: String(parsed.source || ''),
        medium: String(parsed.medium || ''),
        campaign: String(parsed.campaign || ''),
      }
    }
  } catch {
    // ignore
  }
  return empty
}

export function getTrialClaimSource(): string {
  const attr = captureAttribution()
  return attr.source || 'studio'
}

export function trackStudioEvent(
  event: StudioAnalyticsEvent,
  meta: Record<string, unknown> = {},
): void {
  if (!isHostedTelemetryActive()) return
  const attr = captureAttribution()
  const payload = {
    event,
    path: '/studio/',
    source: attr.source,
    medium: attr.medium,
    campaign: attr.campaign,
    lang: currentLocale.value,
    meta,
  }
  try {
    void fetch('/v1/analytics/event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      keepalive: true,
    }).catch(() => {})
  } catch {
    // Never let analytics interfere with UI
  }
}
