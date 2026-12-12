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
import { beforeEach, describe, expect, it } from 'vitest'

import {
  buildUniHubHandoffUrl,
  capturePartnerReferralCode,
  DEFAULT_LLMROUTER_APP_ID,
  DEFAULT_LLMROUTER_REDIRECT_URI,
  REFERRAL_STORAGE_KEY,
  resolveHandoffRedirectUri,
} from '../unihub-handoff'

describe('unihub-handoff', () => {
  beforeEach(() => {
    window.sessionStorage.clear()
  })

  it('resolves whitelisted redirect URIs for production, local dev, and unknown hosts', () => {
    expect(
      resolveHandoffRedirectUri({
        origin: 'https://llmrouter.quukk.com',
        pathname: '/',
      })
    ).toBe('https://llmrouter.quukk.com/')
    expect(
      resolveHandoffRedirectUri({
        origin: 'https://llmrouter.quukk.com',
        pathname: '/docs/',
      })
    ).toBe('https://llmrouter.quukk.com/docs')
    expect(
      resolveHandoffRedirectUri({
        origin: 'http://127.0.0.1:3000',
        pathname: '/docs',
      })
    ).toBe('http://127.0.0.1:3000/docs')
    expect(
      resolveHandoffRedirectUri({
        origin: 'https://preview.example.invalid',
        pathname: '/docs',
      })
    ).toBe(DEFAULT_LLMROUTER_REDIRECT_URI)
  })

  it('builds UniHub handoff URLs for issue_key, checkout, models, and recharge', () => {
    const keyUrl = new URL(
      buildUniHubHandoffUrl('issue_key', {
        state: 'llmrouter-hero-signup',
        intent: 'register',
        location: { origin: 'https://llmrouter.quukk.com', pathname: '/' },
      })
    )
    expect(keyUrl.origin + keyUrl.pathname).toBe(
      'https://unihub.quukk.com/handoff'
    )
    expect(keyUrl.searchParams.get('app_id')).toBe(DEFAULT_LLMROUTER_APP_ID)
    expect(keyUrl.searchParams.get('redirect_uri')).toBe(
      'https://llmrouter.quukk.com/'
    )
    expect(keyUrl.searchParams.get('action')).toBe('issue_key')
    expect(keyUrl.searchParams.get('state')).toBe('llmrouter-hero-signup')
    expect(keyUrl.searchParams.get('intent')).toBe('register')
    expect(keyUrl.searchParams.has('ref')).toBe(false)

    const storeUrl = new URL(
      buildUniHubHandoffUrl('checkout', {
        state: 'llmrouter-pricing',
        tierId: 'pro_monthly',
        location: { origin: 'https://llmrouter.quukk.com', pathname: '/' },
      })
    )
    expect(storeUrl.searchParams.get('action')).toBe('checkout')
    expect(storeUrl.searchParams.get('tier_id')).toBe('pro_monthly')
  })

  it('captures valid partner referral codes across pages and strips malformed codes', () => {
    expect(capturePartnerReferralCode('?ref=uh7k9m2p&utm=ad')).toBe('UH7K9M2P')
    expect(window.sessionStorage.getItem(REFERRAL_STORAGE_KEY)).toBe('UH7K9M2P')

    const docsHandoff = new URL(
      buildUniHubHandoffUrl('issue_key', {
        search: '',
        location: { origin: 'https://llmrouter.quukk.com', pathname: '/docs' },
      })
    )
    expect(docsHandoff.searchParams.get('redirect_uri')).toBe(
      'https://llmrouter.quukk.com/docs'
    )
    expect(docsHandoff.searchParams.get('ref')).toBe('UH7K9M2P')

    window.sessionStorage.clear()
    expect(capturePartnerReferralCode('?ref=bad<script>')).toBe('')
    const cleanUrl = new URL(
      buildUniHubHandoffUrl('models', {
        search: '?ref=bad<script>',
        location: { origin: 'https://llmrouter.quukk.com', pathname: '/' },
      })
    )
    expect(cleanUrl.searchParams.has('ref')).toBe(false)
  })
})
