import { Container, Group } from '@mantine/core'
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
    <span className="osg-mark" style={{ background: 'transparent' }} aria-hidden="true">
      <svg width="100%" height="100%" viewBox="0 0 32 32" fill="none" focusable="false">
        <rect width="32" height="32" rx="6" fill="#1d4ed8" />
        <ellipse cx="16" cy="15.6" rx="5.3" ry="5.9" stroke="#fff" strokeWidth="3" fill="none" />
      </svg>
    </span>
  )
}

// Main-site top navigation (English wording, same order as openshopgraph.com/en/).
// Shown from the `md` breakpoint (see Header.module.css .mainNav): the status page keeps its single-row header.
const MAIN_NAV: { label: string; path: string }[] = [
  { label: 'All shops', path: '/en/shops/' },
  { label: 'Categories', path: '/en/category/' },
  { label: 'For AI agents', path: '/en/for-ai-agents/' },
  { label: 'How it works', path: '/en/how-it-works/' },
]

export default function Header({ style }: { style?: React.CSSProperties }) {
  const { t } = useTranslation('common')
  const linkToElement = (link: PageConfigLink, i: number) => {
    return (
      <a
        key={i}
        href={link.link}
        target={link.link.startsWith('/') ? undefined : '_blank'}
        className={classes.link}
        data-active={link.highlight}
      >
        {link.label}
      </a>
    )
  }

  const links = [{ label: t('Incidents'), link: '/incidents' }, ...(pageConfig.links || [])]
  const mainNav = MAIN_NAV.map((n) => ({ label: n.label, link: `${BRAND_LINK}${n.path}` }))

  // On narrow viewports the row is: wordmark + nav. Measured at 360px, adding
  // the 150px "openshopgraph.com" link — which points exactly where the
  // wordmark already points — wrapped the nav onto a second line: 65px of
  // content inside a 56px header (clipping "Incidents") plus 11px of horizontal
  // page overflow. Dropping the duplicate is what makes it fit; see the
  // min-height in Header.module.css for the guard against the next long label.
  const compactLinks = links.filter(
    (link) =>
      link.link.replace(/\/$/, '') !== BRAND_LINK && (link.highlight || link.link.startsWith('/'))
  )

  return (
    <header className={classes.header} style={style}>
      <Container size="md" className={classes.inner}>
        <div>
          <a href={BRAND_LINK} className="osg-brand">
            <OsgMark />
            OpenShopGraph
            <span className="osg-status-label">&nbsp;Status</span>
          </a>
        </div>

        <Group gap={5} visibleFrom="sm">
          {linkToElement(links[0]!, 0)}
          {mainNav.map((n, i) => (
            // From `md` (992 px) only: brand + 4 links + Incidents + highlight link need ~890 px, so
            // between 768 and ~890 px the row would wrap onto a second line (measured by the checker).
            <a key={`main-${i}`} href={n.link} className={`${classes.link} ${classes.mainNav}`}>
              {n.label}
            </a>
          ))}
          {links.slice(1).map((l, i) => linkToElement(l, i + 100))}
        </Group>

        <Group gap={5} hiddenFrom="sm">
          {compactLinks.map(linkToElement)}
        </Group>
      </Container>
    </header>
  )
}
