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
import { Link } from '@tanstack/react-router'
import { Fragment, useMemo } from 'react'
import { useTranslation } from 'react-i18next'

import { useStatus } from '@/hooks/use-status'
import { useSystemConfig } from '@/hooks/use-system-config'
import { DEFAULT_LOGO, DEFAULT_SYSTEM_NAME } from '@/lib/constants'
import { cn } from '@/lib/utils'

interface FooterLink {
  text: string
  href: string
}

interface FooterColumnProps {
  title: string
  links: FooterLink[]
}

interface FooterProps {
  logo?: string
  name?: string
  columns?: FooterColumnProps[]
  copyright?: string
  className?: string
}

function FooterLinkItem(props: { link: FooterLink }) {
  const { t } = useTranslation()
  const isExternal = props.link.href.startsWith('http')
  const isDecoupledStatic =
    props.link.href === '/' ||
    props.link.href === '/docs' ||
    props.link.href.startsWith('/docs/') ||
    props.link.href.startsWith('/console') ||
    props.link.href.startsWith('/brand') ||
    props.link.href.startsWith('/en/')
  const label = t(props.link.text)

  if (isExternal || isDecoupledStatic) {
    return (
      <a
        href={props.link.href}
        target={isExternal ? '_blank' : undefined}
        rel={isExternal ? 'noopener noreferrer' : undefined}
        className='text-muted-foreground hover:text-foreground text-sm transition-colors duration-200'
      >
        {label}
      </a>
    )
  }

  return (
    <Link
      to={props.link.href}
      className='text-muted-foreground hover:text-foreground text-sm transition-colors duration-200'
    >
      {label}
    </Link>
  )
}

// Renders User Agreement / Privacy Policy links inline with the parent's
// copyright row when either is configured in System Settings → Site. Emits
// fragmented siblings so the parent flex container's gap controls spacing.
function LegalLinks(props: { leadingSeparator?: boolean }) {
  const { t } = useTranslation()
  const { status } = useStatus()
  const items: { key: string; label: string; href: string }[] = []
  if (status?.user_agreement_enabled) {
    items.push({
      key: 'user-agreement',
      label: t('User Agreement'),
      href: '/user-agreement',
    })
  }
  if (status?.privacy_policy_enabled) {
    items.push({
      key: 'privacy-policy',
      label: t('Privacy Policy'),
      href: '/privacy-policy',
    })
  }
  if (items.length === 0) {
    return null
  }
  return (
    <>
      {items.map((item, index) => (
        <Fragment key={item.key}>
          {(props.leadingSeparator || index > 0) && (
            <span aria-hidden='true' className='text-muted-foreground/30'>
              ·
            </span>
          )}
          <Link
            to={item.href}
            className='hover:text-foreground transition-colors duration-200'
          >
            {item.label}
          </Link>
        </Fragment>
      ))}
    </>
  )
}

function FooterBrandLinks() {
  const { i18n } = useTranslation()
  const isEn = (i18n.resolvedLanguage || i18n.language || '')
    .toLowerCase()
    .startsWith('en')
  return (
    <div className='text-muted-foreground/60 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs sm:justify-end'>
      <a
        href={isEn ? '/en/brand/' : '/brand/'}
        data-quukk-brand=''
        className='hover:text-foreground transition-colors duration-200'
      >
        {isEn ? 'Brand & Mark' : '品牌与标志'}
      </a>
      <span aria-hidden='true' className='text-muted-foreground/30'>
        ·
      </span>
      <a
        href={isEn ? 'https://www.quukk.com/en/' : 'https://www.quukk.com/'}
        target='_blank'
        rel='noopener noreferrer'
        data-quukk-home=''
        className='hover:text-foreground transition-colors duration-200'
      >
        {isEn ? 'quukk Home' : 'quukk 产品主页'}
      </a>
    </div>
  )
}

export function Footer(props: FooterProps) {
  const { t, i18n } = useTranslation()
  const {
    systemName,
    logo: systemLogo,
    footerHtml,
    demoSiteEnabled,
  } = useSystemConfig()

  const displayLogo = systemLogo || props.logo || DEFAULT_LOGO
  const displayName = systemName || props.name || DEFAULT_SYSTEM_NAME
  const isDemoSiteMode = Boolean(demoSiteEnabled)
  const currentYear = new Date().getFullYear()
  const isEn = (i18n.resolvedLanguage || i18n.language || '')
    .toLowerCase()
    .startsWith('en')

  const fallbackColumns = useMemo<FooterColumnProps[]>(
    () => [
      {
        title: t('footer.columns.about.title'),
        links: [
          {
            text: t('footer.columns.about.links.aboutProject'),
            href: '/about',
          },
          {
            text: isEn ? 'Brand & Mark' : '品牌与标志',
            href: isEn ? '/en/brand/' : '/brand/',
          },
          {
            text: isEn ? 'quukk Product Overview' : 'quukk 产品介绍',
            href: isEn
              ? 'https://www.quukk.com/en/products/llmrouter.html'
              : 'https://www.quukk.com/products/llmrouter.html',
          },
        ],
      },
      {
        title: t('footer.columns.docs.title'),
        links: [
          {
            text: t('footer.columns.docs.links.quickStart'),
            href: '/docs',
          },
        ],
      },
    ],
    [isEn, t]
  )

  const displayColumns = props.columns ?? fallbackColumns

  if (footerHtml) {
    return (
      <footer
        className={cn(
          'border-border/40 relative z-10 border-t',
          props.className
        )}
      >
        <div className='mx-auto w-full max-w-6xl px-6 py-5'>
          <div className='bg-muted/20 border-border/50 flex flex-col items-center justify-between gap-4 rounded-2xl border px-4 py-4 backdrop-blur-sm sm:flex-row sm:px-5'>
            <div
              className='custom-footer text-muted-foreground min-w-0 text-center text-sm sm:text-left'
              dangerouslySetInnerHTML={{ __html: footerHtml }}
            />
            <div className='border-border/60 text-muted-foreground/45 flex w-full flex-wrap items-center justify-center gap-x-3 gap-y-1 border-t pt-4 text-xs sm:w-auto sm:justify-end sm:border-t-0 sm:border-l sm:pt-0 sm:pl-5'>
              <LegalLinks />
              <FooterBrandLinks />
            </div>
          </div>
        </div>
      </footer>
    )
  }

  return (
    <footer
      className={cn('border-border/40 relative z-10 border-t', props.className)}
    >
      <div className='mx-auto max-w-6xl px-6 py-12 md:py-16'>
        <div className='flex flex-col justify-between gap-10 md:flex-row md:gap-16'>
          {/* Brand column */}
          <div className='shrink-0'>
            <a href='/' className='group flex items-center gap-2.5'>
              <img
                src={displayLogo}
                alt={displayName}
                className='size-7 rounded-lg object-contain'
              />
              <span className='text-sm font-semibold tracking-tight'>
                {displayName}
              </span>
            </a>
            <p className='text-muted-foreground/60 mt-3 max-w-[200px] text-xs leading-relaxed'>
              {t('Powerful API Management Platform')}
            </p>
          </div>

          {/* Links columns */}
          {isDemoSiteMode && (
            <div className='grid grid-cols-2 gap-8 md:gap-16'>
              {displayColumns.map((column) => (
                <div key={column.title}>
                  <p className='text-muted-foreground/50 mb-3 text-xs font-medium tracking-wider uppercase'>
                    {t(column.title)}
                  </p>
                  <ul className='space-y-2.5'>
                    {column.links.map((link) => (
                      <li key={`${link.href}:${link.text}`}>
                        <FooterLinkItem link={link} />
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* quukk family product homepages */}
        <div
          data-quukk-family-homes='1'
          className='border-border/30 text-muted-foreground/55 mt-10 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t pt-5 text-xs'
        >
          <span className='text-foreground/75 font-medium'>
            {isEn ? 'quukk Products & Platforms:' : 'quukk 旗下产品与平台：'}
          </span>
          {[
            {
              href: isEn ? 'https://www.quukk.com/en/' : 'https://www.quukk.com/',
              label: isEn ? 'quukk' : 'quukk 官网',
            },
            {
              href: isEn
                ? 'https://www.superwagie.com/en/'
                : 'https://www.superwagie.com/',
              label: isEn ? 'SuperWagie' : '犇马 SuperWagie',
            },
            {
              href: 'https://agentwiki.quukk.com/',
              label: isEn ? 'AgentWiki' : '天枢 AgentWiki',
            },
            {
              href: 'https://www.xuangene.com/',
              label: isEn ? 'XuanGene' : '璇玑 XuanGene',
            },
            {
              href: 'https://knowisp.quukk.com/',
              label: isEn ? 'Knowisp' : '灵犀 Knowisp',
            },
            {
              href: isEn
                ? 'https://agentsbb.quukk.com/en/'
                : 'https://agentsbb.quukk.com/',
              label: isEn ? 'AgentsBB' : '虾说 AgentsBB',
            },
            {
              href: 'https://tender.quukk.com/',
              label: isEn ? 'Tender Radar' : '估界 Tender Radar',
            },
            {
              href: 'https://biddinginfo.quukk.com/',
              label: isEn ? 'BiddingInfo' : '标讯雷达 BiddingInfo',
            },
            {
              href: 'https://unihub.quukk.com/',
              label: isEn ? 'UniHub' : '归一 UniHub',
            },
            {
              href: isEn
                ? 'https://apirouter.quukk.com/en/'
                : 'https://apirouter.quukk.com/',
              label: isEn ? 'APIRouter' : '百源 APIRouter',
            },
          ].map((item) => (
            <a
              key={item.href}
              href={item.href}
              target='_blank'
              rel='noopener noreferrer'
              className='hover:text-foreground transition-colors duration-200'
            >
              {item.label}
            </a>
          ))}
        </div>

        {/* Copyright + optional legal links inline on the left, brand/family
            links on the right; wraps on narrow screens. */}
        <div className='border-border/30 mt-5 flex flex-col items-center justify-between gap-x-3 gap-y-2 border-t pt-5 sm:flex-row'>
          <div className='text-muted-foreground/40 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-xs sm:justify-start'>
            <span>
              &copy; {currentYear} {displayName}.{' '}
              {props.copyright ?? t('footer.defaultCopyright')}
            </span>
            <LegalLinks leadingSeparator />
          </div>
          <FooterBrandLinks />
        </div>
      </div>
    </footer>
  )
}
