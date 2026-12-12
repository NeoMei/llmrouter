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
import { renderHook } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { useTopNavLinks } from '../use-top-nav-links'

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (k: string) => k }),
}))

vi.mock('@/hooks/use-status', () => ({
  useStatus: () => ({ status: { header_nav_modules: '' } }),
}))

vi.mock('@/stores/auth-store', () => ({
  useAuthStore: () => ({ auth: { user: { id: 1, role: 100 } } }),
}))

describe('useTopNavLinks decoupled brand-site navigation', () => {
  it('forces full-document same-tab navigation for Home, Models, Pricing, and Docs without cross-site handoff', () => {
    const { result } = renderHook(() => useTopNavLinks())
    const byTitle = Object.fromEntries(
      result.current.map((item) => [item.title, item])
    )

    expect(byTitle.Home).toMatchObject({
      href: '/',
      external: true,
      sameTab: true,
    })
    expect(byTitle.Models).toMatchObject({
      href: '/console/?tab=models',
      external: true,
      sameTab: true,
    })
    expect(byTitle.Pricing).toMatchObject({
      href: '/console/?tab=plans',
      external: true,
      sameTab: true,
    })
    expect(byTitle.Docs).toMatchObject({
      href: '/docs',
      external: true,
      sameTab: true,
    })
    expect(byTitle.Console).toMatchObject({
      href: '/dashboard',
    })

    for (const link of result.current) {
      expect(link.href).not.toContain('unihub.quukk.com/handoff')
    }
  })
})
