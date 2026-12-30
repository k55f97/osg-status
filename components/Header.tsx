import { Burger } from '@mantine/core'
import { useState } from 'react'
import classes from '@/styles/Header.module.css'
import { pageConfig } from '@/uptime.config'
import { PageConfigLink } from '@/types/config'
import { useTranslation } from 'react-i18next'

// Target of the wordmark on the left. Nav links pointing here are duplicates.
//
// DERIVED from pageConfig, never written out a second time. It used to be its
// own literal ('https://openshopgraph.org') while uptime.config.ts held the
// same URL separately, and the two silently drifted apart the moment the site
// moved to openshopgraph.com: the dedup below compares by exact string, so a
// stale BRAND_LINK matches nothing and the "duplicate" nav link survives.
// Measured on the live page at 360px with the two out of sync — 18px of
// horizontal page overflow and a 66px header in the 56px slot, clipping
// "Incidents", i.e. exactly the layout break the comment further down was
// written to prevent. Neither `next build` nor `next lint` can see it.
// Deriving both the wordmark href and the comparison from the one highlighted
// config link makes that drift impossible rather than merely fixed once.
const BRAND_LINK =
  (pageConfig.links || []).find((l) => l.highlight)?.link.replace(/\/$/, '') ??
  'https://openshopgraph.com'

// OSG brand mark = the blue O tile (owner decision 2026-11-17), the same SVG as
// the wordmark on openshopgraph.com (BaseLayout.astro .top-brand .mark). The SVG
// draws its own tile, so the span carries no background of its own.
function OsgMark() {
  return (
    <span className={classes.mark} aria-hidden="true">
      <svg width="100%" height="100%" viewBox="0 0 32 32" fill="none" focusable="false">
        <rect width="32" height="32" rx="6" fill="#1d4ed8" />
        <ellipse cx="16" cy="15.6" rx="5.3" ry="5.9" stroke="#fff" strokeWidth="3" fill="none" />
      </svg>
    </span>
  )
}

// Main-site top navigation (English wording, same order as openshopgraph.com/en/).
// From 961px in one row, below that in the menu (see Header.module.css).
const MAIN_NAV: { label: string; path: string }[] = [
  { label: 'All shops', path: '/en/shops/' },
  { label: 'Categories', path: '/en/category/' },
  { label: 'For AI agents', path: '/en/for-ai-agents/' },
  { label: 'How it works', path: '/en/how-it-works/' },
]

export default function Header() {
  const { t } = useTranslation('common')
  const [open, setOpen] = useState(false)

  // The highlighted config link points where the wordmark already points; showing it twice costs the
  // one-row header its room.
  const links: PageConfigLink[] = [
    ...MAIN_NAV.map((n) => ({ label: n.label, link: `${BRAND_LINK}${n.path}` })),
    { label: t('Incidents'), link: '/incidents' },
    ...(pageConfig.links || []).filter((l) => l.link.replace(/\/$/, '') !== BRAND_LINK),
  ]
  const anchors = links.map((link) => (
    <a
      key={link.link}
      href={link.link}
      target={link.link.startsWith('/') ? undefined : '_blank'}
      className={classes.link}
    >
      {link.label}
    </a>
  ))

  return (
    <header className={classes.header}>
      <div className={classes.inner}>
        <a href={BRAND_LINK} className={classes.brand}>
          <OsgMark />
          OpenShopGraph
          <span className={classes.status}>Status</span>
        </a>
        <nav className={classes.nav}>{anchors}</nav>
        <Burger
          size="sm"
          w={44}
          h={44}
          className={classes.burger}
          opened={open}
          onClick={() => setOpen(!open)}
          aria-label="Menu"
          aria-expanded={open}
        />
      </div>
      {open && <nav className={classes.menu}>{anchors}</nav>}
    </header>
  )
}
