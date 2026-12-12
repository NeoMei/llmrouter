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
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'

import { useStatus } from '@/hooks/use-status'
import { parseHeaderNavModulesFromStatus } from '@/lib/nav-modules'
import { useAuthStore } from '@/stores/auth-store'

export type TopNavLink = {
  title: string
  href: string
  disabled?: boolean
  requiresAuth?: boolean
  external?: boolean
  sameTab?: boolean
}

/**
 * Generate top navigation links based on HeaderNavModules configuration from backend /api/status
 * Backend format example (stringified JSON):
 * {
 *   home: true,
 *   console: true,
 *   docs: true,
 *   about: true
 * }
 */
export function useTopNavLinks(): TopNavLink[] {
  const { t } = useTranslation()
  const { status } = useStatus()
  const { auth } = useAuthStore()
  const isOperatorAuthenticated = Boolean(auth.user)

  // Parse HeaderNavModules
  const modules = useMemo(() => {
    return parseHeaderNavModulesFromStatus(
      status as Record<string, unknown> | null
    )
  }, [status])

  // Documentation link (may be external)
  const docsLink: string | undefined = status?.docs_link as string | undefined

  const links: TopNavLink[] = []

  // Home (always force full-document navigation to decoupled static brand homepage)
  if (modules?.home !== false) {
    links.push({
      title: t('Home'),
      href: '/',
      external: true,
      sameTab: true,
    })
  }

  // Same-origin Wanliu Developer Console model rates & plans
  links.push({
    title: t('Models'),
    href: '/console/?tab=models',
    external: true,
    sameTab: true,
  })
  links.push({
    title: t('Pricing'),
    href: '/console/?tab=plans',
    external: true,
    sameTab: true,
  })

  // Console -> native /dashboard for signed-in operators, same-origin /console/ for customers
  if (modules?.console !== false) {
    if (isOperatorAuthenticated) {
      links.push({ title: t('Console'), href: '/dashboard' })
    } else {
      links.push({
        title: t('Console'),
        href: '/console/?tab=keys',
        external: true,
        sameTab: true,
      })
    }
  }

  // Docs (force full-document navigation to decoupled static /docs unless custom external docsLink set)
  if (modules?.docs !== false) {
    if (docsLink) {
      links.push({ title: t('Docs'), href: docsLink, external: true })
    } else {
      links.push({
        title: t('Docs'),
        href: '/docs',
        external: true,
        sameTab: true,
      })
    }
  }

  // About
  if (modules?.about !== false) {
    links.push({ title: t('About'), href: '/about' })
  }

  return links
}
