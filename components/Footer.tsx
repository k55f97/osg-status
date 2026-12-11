import { Container } from '@mantine/core'
import classes from '@/styles/Footer.module.css'
import { pageConfig } from '@/uptime.config'

// Footer structure and wording follow openshopgraph.com/en/ (columns, legal row).
// Links are absolute to the canonical host. The main-site "Status" entry is left out: this page is the status page.
const BRAND_LINK =
  (pageConfig.links || []).find((l) => l.highlight)?.link.replace(/\/$/, '') ?? 'https://openshopgraph.com'

const COLUMNS: { title: string; links: { label: string; path: string }[] }[] = [
  {
    title: 'Find shops',
    links: [
      { label: 'Search shops', path: '/en/' },
      { label: 'Categories', path: '/en/category/' },
      { label: 'All shops A to Z', path: '/en/shops/' },
      { label: 'Verified codes', path: '/en/verified/' },
    ],
  },
  {
    title: 'Research and blog',
    links: [
      { label: 'Studies', path: '/en/research/' },
      { label: 'Blog', path: '/en/blog/' },
      { label: 'Study: codes at checkout', path: '/en/research/coupon-codes-checkout/' },
    ],
  },
  {
    title: 'For AI and developers',
    links: [
      { label: 'For AI agents', path: '/en/for-ai-agents/' },
      { label: 'MCP server', path: '/en/developers/mcp/' },
      { label: 'Developers', path: '/en/developers/' },
    ],
  },
  {
    title: 'About',
    links: [
      { label: 'How we verify', path: '/en/how-it-works/' },
      { label: 'About us', path: '/en/about/' },
      { label: 'Contact', path: '/en/contact/' },
      { label: 'Suggest a shop', path: '/en/eintragen/' },
    ],
  },
]

const LEGAL: { label: string; path: string }[] = [
  { label: 'Imprint', path: '/en/imprint/' },
  { label: 'Privacy', path: '/en/privacy/' },
  { label: 'Terms', path: '/en/terms/' },
  { label: 'Advertising disclosure', path: '/en/advertising-disclosure/' },
]

export default function Footer() {
  return (
    <footer className={classes.footer}>
      <Container size="md">
        <p className={classes.disclosure}>
          <strong>OpenShopGraph</strong> Independent database with no sponsored placements or paid
          rankings, and some coupon codes may earn a commission from the shop.
        </p>
        <div className={classes.cols}>
          {COLUMNS.map((c) => (
            <nav key={c.title} aria-label={c.title}>
              <h2 className={classes.colTitle}>{c.title}</h2>
              <ul className={classes.list}>
                {c.links.map((l) => (
                  <li key={l.path}>
                    <a href={`${BRAND_LINK}${l.path}`}>{l.label}</a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className={classes.legal}>
          <span>© {new Date().getFullYear()} OpenShopGraph</span>
          {LEGAL.map((l) => (
            <a key={l.path} href={`${BRAND_LINK}${l.path}`}>
              {l.label}
            </a>
          ))}
        </div>
      </Container>
    </footer>
  )
}
