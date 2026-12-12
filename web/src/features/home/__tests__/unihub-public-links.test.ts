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

import { docsContent } from '@/features/docs/docs-content'
import { DEFAULT_LLMROUTER_APP_ID } from '@/lib/unihub-handoff'

import { HOME_API_DEMOS } from '../home-content'
import { getHeroPricingHref, getHeroPrimaryAction } from '../home-links'

describe('LLMRouter public pages UniHub Token integration', () => {
  beforeEach(() => {
    window.sessionStorage.clear()
  })

  it('points Hero and CTA actions to UniHub handoff for the standalone LLMRouter app', () => {
    const signUp = getHeroPrimaryAction(false, true)
    expect(signUp.labelKey).toBe('Get Started')
    const signUpUrl = new URL(signUp.href)
    expect(signUpUrl.origin + signUpUrl.pathname).toBe(
      'https://unihub.quukk.com/handoff'
    )
    expect(signUpUrl.searchParams.get('app_id')).toBe(DEFAULT_LLMROUTER_APP_ID)
    expect(signUpUrl.searchParams.get('action')).toBe('issue_key')
    expect(signUpUrl.searchParams.get('intent')).toBe('register')

    const signIn = getHeroPrimaryAction(false, false)
    expect(signIn.labelKey).toBe('Sign in')
    expect(new URL(signIn.href).searchParams.get('intent')).toBeNull()

    const getKey = getHeroPrimaryAction(true, true)
    expect(getKey.labelKey).toBe('Get API Key')
    expect(new URL(getKey.href).searchParams.get('action')).toBe('issue_key')

    const pricingUrl = new URL(getHeroPricingHref())
    expect(pricingUrl.searchParams.get('app_id')).toBe(DEFAULT_LLMROUTER_APP_ID)
    expect(pricingUrl.searchParams.get('action')).toBe('checkout')
  })

  it('uses uh_live_ token header and canonical Wanliu unified model IDs in terminal demos', () => {
    expect(HOME_API_DEMOS.map((d) => d.request[0])).toEqual([
      '"model": "deepseek-v4-pro",',
      '"model": "glm-5.3-flash",',
      '"model": "kimi-k2.7-code",',
      '"model": "qwen3.8-max",',
    ])
    for (const demo of HOME_API_DEMOS) {
      expect(demo.headers).toEqual(['"Authorization: Bearer uh_live_••••"'])
    }
  })

  it('exposes Token issuance, store packs, and live model catalog links in zhCN and en docs', () => {
    const zhLinks = docsContent.zhCN.sections.flatMap((s) =>
      s.links.map((l) => l.href)
    )
    expect(zhLinks).toEqual(['/keys', '/store', '/models'])

    const enLinks = docsContent.en.sections.flatMap((s) =>
      s.links.map((l) => l.href)
    )
    expect(enLinks).toEqual(['/keys', '/store', '/models'])
  })
})
