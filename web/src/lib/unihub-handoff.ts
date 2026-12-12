/*
Copyright (C) 2023-2026 QuantumNous

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU Affero General Public License as
published by the Free Software Foundation, either version 3 of the
License, or (at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
GNU Affero General Public License for more details.

You should have received a copy of the GNU Affero General Public License
along with this program. If not, see <https://www.gnu.org/licenses/>.

For commercial licensing, please contact support@quantumnous.com
*/
export const DEFAULT_UNIHUB_ORIGIN = 'https://unihub.quukk.com'
export const DEFAULT_LLMROUTER_APP_ID = 'b4e9c210-6f3a-4d8e-9a12-7c5f80e319ab'
export const DEFAULT_LLMROUTER_REDIRECT_URI = 'https://llmrouter.quukk.com/'
export const REFERRAL_STORAGE_KEY = 'unihub_partner_ref'

export type UniHubHandoffAction =
  | 'issue_key'
  | 'checkout'
  | 'models'
  | 'recharge'

const REFERRAL_CODE_RE = /^[A-Za-z0-9]{6,16}$/

const REGISTERED_REDIRECT_ORIGINS = new Set([
  'https://llmrouter.quukk.com',
  'http://127.0.0.1:3000',
  'http://localhost:3000',
])

export interface HandoffLocationLike {
  origin: string
  pathname?: string
  search?: string
}

function currentBrowserLocation(): HandoffLocationLike | null {
  if (typeof window === 'undefined' || !window.location) {
    return null
  }
  return {
    origin: window.location.origin,
    pathname: window.location.pathname,
    search: window.location.search,
  }
}

export function normalizePartnerReferralCode(
  rawValue: string | null | undefined
): string {
  const trimmed = (rawValue ?? '').trim()
  if (!REFERRAL_CODE_RE.test(trimmed)) {
    return ''
  }
  return trimmed.toUpperCase()
}

export function capturePartnerReferralCode(explicitSearch?: string): string {
  const loc = currentBrowserLocation()
  const search = explicitSearch ?? loc?.search ?? ''
  if (search) {
    const candidate = normalizePartnerReferralCode(
      new URLSearchParams(search).get('ref')
    )
    if (candidate) {
      try {
        if (typeof window !== 'undefined' && window.sessionStorage) {
          window.sessionStorage.setItem(REFERRAL_STORAGE_KEY, candidate)
        }
      } catch {
        // Ignore restricted storage environments.
      }
      return candidate
    }
  }

  try {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      const stored = normalizePartnerReferralCode(
        window.sessionStorage.getItem(REFERRAL_STORAGE_KEY)
      )
      if (stored) {
        return stored
      }
    }
  } catch {
    // Ignore restricted storage environments.
  }

  return ''
}

export function resolveHandoffRedirectUri(
  locationOverride?: HandoffLocationLike | null
): string {
  const loc = locationOverride ?? currentBrowserLocation()
  if (!loc?.origin || !REGISTERED_REDIRECT_ORIGINS.has(loc.origin)) {
    return DEFAULT_LLMROUTER_REDIRECT_URI
  }
  const cleanPath = (loc.pathname ?? '/').replace(/\/+$/, '')
  if (cleanPath === '/docs') {
    return `${loc.origin}/docs`
  }
  return `${loc.origin}/`
}

export interface BuildUniHubHandoffOptions {
  state?: string
  intent?: 'register'
  skuId?: string
  tierId?: string
  unihubOrigin?: string
  appId?: string
  redirectUri?: string
  refCode?: string
  search?: string
  location?: HandoffLocationLike | null
}

export function buildUniHubHandoffUrl(
  action: UniHubHandoffAction,
  options: BuildUniHubHandoffOptions = {}
): string {
  const origin = (options.unihubOrigin || DEFAULT_UNIHUB_ORIGIN).replace(
    /\/+$/,
    ''
  )
  const appId = (options.appId || DEFAULT_LLMROUTER_APP_ID).trim()
  const redirectUri =
    options.redirectUri || resolveHandoffRedirectUri(options.location)
  const state = (options.state || `llmrouter-${action}`).trim()

  const params = new URLSearchParams({
    app_id: appId,
    redirect_uri: redirectUri,
    action,
    state,
  })

  if (options.skuId) {
    params.set('sku_id', options.skuId)
  }
  if (options.tierId) {
    params.set('tier_id', options.tierId)
  }
  if (options.intent === 'register') {
    params.set('intent', 'register')
  }

  const ref =
    options.refCode !== undefined
      ? normalizePartnerReferralCode(options.refCode)
      : capturePartnerReferralCode(options.search)
  if (ref) {
    params.set('ref', ref)
  }

  return `${origin}/handoff?${params.toString()}`
}
