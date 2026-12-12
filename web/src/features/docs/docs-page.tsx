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
import { useTranslation } from 'react-i18next'

import { CopyButton } from '@/components/copy-button'
import { PublicLayout } from '@/components/layout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { buildUniHubHandoffUrl } from '@/lib/unihub-handoff'

import {
  docsContent,
  docsLanguageForInterface,
  type DocsLanguage,
  type DocsLink,
} from './docs-content'

function resolveDocsLinkHref(href: DocsLink['href']): string {
  switch (href) {
    case '/store':
    case '/pricing':
      return buildUniHubHandoffUrl('checkout', {
        state: 'llmrouter-docs-store',
      })
    case '/models':
      return buildUniHubHandoffUrl('models', { state: 'llmrouter-docs-models' })
    case '/keys':
    default:
      return buildUniHubHandoffUrl('issue_key', {
        state: 'llmrouter-docs-keys',
      })
  }
}

const pageLabels: Record<
  DocsLanguage,
  {
    connectionCheck: string
    navigation: string
  }
> = {
  zhCN: {
    connectionCheck: '最小连接检查',
    navigation: '文档导航',
  },
  en: {
    connectionCheck: 'Minimal connection check',
    navigation: 'Documentation navigation',
  },
  fr: {
    connectionCheck: 'Vérification minimale',
    navigation: 'Navigation de la documentation',
  },
  ru: {
    connectionCheck: 'Минимальная проверка',
    navigation: 'Навигация по документации',
  },
  ja: {
    connectionCheck: '最小接続確認',
    navigation: 'ドキュメントナビゲーション',
  },
  vi: {
    connectionCheck: 'Kiểm tra tối thiểu',
    navigation: 'Điều hướng tài liệu',
  },
  zhTW: {
    connectionCheck: '最小連接檢查',
    navigation: '文件導覽',
  },
}

function DocsCodeBlock(props: { label: string; value: string }) {
  const { t } = useTranslation()

  return (
    <div className='bg-muted/40 rounded-lg border p-3'>
      <div className='mb-2 flex items-center justify-between gap-3'>
        <span className='text-sm font-medium'>{props.label}</span>
        <CopyButton
          aria-label={t('Copy {{field}}', { field: props.label })}
          size='sm'
          value={props.value}
          variant='outline'
        >
          {t('Copy')}
        </CopyButton>
      </div>
      <code className='bg-background block rounded px-3 py-2 text-sm break-all select-all'>
        {props.value}
      </code>
    </div>
  )
}

export function DocsPage() {
  const { i18n, t } = useTranslation()
  const language = docsLanguageForInterface(i18n.language)
  const content = docsContent[language]
  const labels = pageLabels[language]
  const baseUrl = new URL('/v1', window.location.origin).href
  const connectionCheck = `curl -sS ${baseUrl}/models -H "Authorization: Bearer $LLMROUTER_TOKEN"`

  return (
    <PublicLayout>
      <div className='mx-auto max-w-5xl pb-10'>
        <div className='max-w-2xl space-y-2 border-b pb-6'>
          <h1 className='text-3xl font-semibold tracking-tight'>
            {content.title}
          </h1>
          <p className='text-muted-foreground'>{content.introduction}</p>
        </div>

        <div className='mt-6 grid gap-6 md:grid-cols-[12rem_minmax(0,1fr)] md:gap-8'>
          <nav aria-label={labels.navigation}>
            <div className='flex flex-wrap gap-1 md:sticky md:top-20 md:block md:space-y-1'>
              {content.sections.map((section) => (
                <a
                  key={section.id}
                  href={`#${section.id}`}
                  className='text-muted-foreground hover:bg-muted hover:text-foreground block rounded-md px-3 py-2 text-sm transition-colors'
                >
                  {section.title}
                </a>
              ))}
            </div>
          </nav>

          <div className='min-w-0 space-y-5'>
            {content.sections.map((section) => (
              <section
                key={section.id}
                id={section.id}
                aria-labelledby={`${section.id}-title`}
                className='scroll-mt-24'
              >
                <Card>
                  <CardHeader>
                    <CardTitle>
                      <h2 id={`${section.id}-title`}>{section.title}</h2>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className='space-y-4'>
                    <p className='text-muted-foreground leading-6'>
                      {section.body}
                    </p>

                    {section.id === 'connection-address' && (
                      <DocsCodeBlock label={t('Base URL')} value={baseUrl} />
                    )}

                    {section.agents && (
                      <ul className='space-y-3' aria-label={section.title}>
                        {section.agents.map((agent) => (
                          <li
                            key={agent.name}
                            className='rounded-md border p-3'
                          >
                            <p className='font-medium'>{agent.name}</p>
                            <p className='text-muted-foreground mt-1 text-sm leading-5'>
                              {agent.detail}
                            </p>
                          </li>
                        ))}
                      </ul>
                    )}

                    {section.id === 'verify' && (
                      <DocsCodeBlock
                        label={labels.connectionCheck}
                        value={connectionCheck}
                      />
                    )}

                    {section.links.length > 0 && (
                      <div className='flex flex-wrap gap-2'>
                        {section.links.map((link) => (
                          <a
                            key={link.href}
                            href={resolveDocsLinkHref(link.href)}
                            className='text-primary hover:bg-muted inline-flex rounded-md px-2 py-1 text-sm font-medium underline-offset-4 hover:underline'
                          >
                            {link.label}
                          </a>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </section>
            ))}
          </div>
        </div>
      </div>
    </PublicLayout>
  )
}
