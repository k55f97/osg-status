import classes from '@/styles/Footer.module.css'
import { pageConfig } from '@/uptime.config'
import { footerRechtliches, footerRechtlichesName, footerSpalten } from '@/design/footerSpalten'

// Spalten, Rechtliches und Beschriftungen kommen aus dem Design-Paket (design/footerSpalten.ts, ERZEUGT aus dem
// Hauptrepo); hier steht kein Wortlaut mehr. Links gelten gegen den Hauptseiten-Host (BRAND_LINK).
// Der Status-Eintrag der Hauptseite entfaellt: diese Seite ist die Statusseite.
const BRAND_LINK =
  (pageConfig.links || []).find((l) => l.highlight)?.link.replace(/\/$/, '') ??
  'https://openshopgraph.com'
const ist_status = (href: string) => /^https?:\/\/status\./.test(href)
const abs = (href: string) => (/^https?:/.test(href) ? href : `${BRAND_LINK}${href}`)

export default function Footer() {
  const spalten = footerSpalten('en')
    .map((c) => ({ ...c, links: c.links.filter((l) => !ist_status(l.href)) }))
    .filter((c) => c.links.length > 0)
  return (
    <footer className={classes.footer}>
      <div className={classes.wrap}>
        <div className={classes.top}>
          <div className={classes.brand}>
            <div className={classes.logo}>OpenShopGraph</div>
            <p>
              Independent database with no sponsored placements or paid rankings, and some coupon
              codes may earn a commission from the shop.
            </p>
          </div>
          {spalten.map((c) => (
            <nav key={c.title} className={classes.col} aria-label={c.title}>
              <div>{c.title}</div>
              {c.links.map((l) => (
                <a key={l.href} href={abs(l.href)}>
                  {l.label}
                </a>
              ))}
            </nav>
          ))}
        </div>
        <div className={classes.bottom}>
          <nav className={classes.legal} aria-label={footerRechtlichesName('en')}>
            {footerRechtliches('en').map((l) => (
              <a key={l.href} href={abs(l.href)}>
                {l.label}
              </a>
            ))}
          </nav>
          <span>© {new Date().getFullYear()} OpenShopGraph</span>
        </div>
      </div>
    </footer>
  )
}
