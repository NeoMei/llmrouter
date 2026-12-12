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
import { buildUniHubHandoffUrl } from '@/lib/unihub-handoff'

export const HERO_DOCS_PATH = '/docs' as const

export type HeroPrimaryAction =
  | { readonly labelKey: 'Get API Key'; readonly href: string }
  | { readonly labelKey: 'Get Started'; readonly href: string }
  | { readonly labelKey: 'Sign in'; readonly href: string }

export function getHeroPrimaryAction(
  isAuthenticated: boolean,
  registrationEnabled: boolean
): HeroPrimaryAction {
  if (isAuthenticated) {
    return {
      labelKey: 'Get API Key',
      href: buildUniHubHandoffUrl('issue_key', {
        state: 'llmrouter-hero-keys',
      }),
    }
  }

  if (!registrationEnabled) {
    return {
      labelKey: 'Sign in',
      href: buildUniHubHandoffUrl('issue_key', {
        state: 'llmrouter-hero-signin',
      }),
    }
  }

  return {
    labelKey: 'Get Started',
    href: buildUniHubHandoffUrl('issue_key', {
      state: 'llmrouter-hero-signup',
      intent: 'register',
    }),
  }
}

export function getHeroPricingHref(): string {
  return buildUniHubHandoffUrl('checkout', { state: 'llmrouter-hero-pricing' })
}

export const SUPPORTED_CODING_APPS = [
  {
    id: 'claude-code',
    name: 'Claude Code',
    href: 'https://claude.com/product/claude-code',
  },
  {
    id: 'codex',
    name: 'Codex',
    href: 'https://openai.com/codex/',
  },
  {
    id: 'open-code',
    name: 'OpenCode',
    href: 'https://opencode.ai/',
  },
] as const

export const FEATURED_AGENT_APPS = [
  {
    id: 'superwagie',
    name: '犇马',
    href: 'https://www.superwagie.com/',
    logo: '/brand/agents/superwagie.png',
  },
  {
    id: 'workbuddy',
    name: 'WorkBuddy',
    href: 'https://www.workbuddy.cn/',
    logo: '/brand/agents/workbuddy.svg',
  },
  {
    id: 'zcode',
    name: 'ZCode',
    href: 'https://zcode.z.ai/cn',
    logo: '/brand/agents/zcode.png',
  },
  {
    id: 'qwenwork',
    name: '千问办公',
    href: 'https://qwenwork.cn/',
    logo: '/brand/agents/qwenwork.png',
  },
  {
    id: 'doubao-work',
    name: '豆包工作',
    href: 'https://www.doubao.com/work',
    logo: '/brand/agents/doubao-work.png',
  },
] as const
