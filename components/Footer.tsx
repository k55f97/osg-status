import { Container } from '@mantine/core'
import classes from '@/styles/Footer.module.css'
import { pageConfig } from '@/uptime.config'
import { footerRechtliches, footerRechtlichesName, footerSpalten } from '@/design/footerSpalten'

// Spalten, Rechtliches und Beschriftungen kommen aus dem Design-Paket (design/footerSpalten.ts, ERZEUGT aus dem
// Hauptrepo); hier steht kein Wortlaut mehr. Links gelten gegen den Hauptseiten-Host (BRAND_LINK).
// Der Status-Eintrag der Hauptseite entfaellt: diese Seite ist die Statusseite.
const BRAND_LINK =
  (pageConfig.links || []).find((l) => l.highlight)?.link.replace(/\/$/, '') ?? 'https://openshopgraph.com'
const ist_status = (href: string) => /^https?:\/\/status\./.test(href)
const abs = (href: string) => (/^https?:/.test(href) ? href : `${BRAND_LINK}${href}`)

export default function Footer() {
  const spalten = footerSpalten('en')
    .map((c) => ({ ...c, links: c.links.filter((l) => !ist_status(l.href)) }))
    .filter((c) => c.links.length > 0)
  return (
    <footer className={classes.footer}>
      <Container size="md">
        <p className={classes.disclosure}>
          <strong>OpenShopGraph</strong> Independent database with no sponsored placements or paid
          rankings, and some coupon codes may earn a commission from the shop.
        </p>
        <div className={classes.cols}>
          {spalten.map((c) => (
            <nav key={c.title} aria-label={c.title}>
              <h2 className={classes.colTitle}>{c.title}</h2>
              <ul className={classes.list}>
                {c.links.map((l) => (
                  <li key={l.href}>
                    <a href={abs(l.href)}>{l.label}</a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <nav className={classes.legal} aria-label={footerRechtlichesName('en')}>
          <span>© {new Date().getFullYear()} OpenShopGraph</span>
          {footerRechtliches('en').map((l) => (
            <a key={l.href} href={abs(l.href)}>
              {l.label}
            </a>
          ))}
        </nav>
      </Container>
    </footer>
  )
}
