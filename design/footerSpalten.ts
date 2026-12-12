// ERZEUGT von scripts/ci/design-paket.mjs --schreiben aus shared/footerSpalten.ts; nicht von Hand aendern. Quelle bleibt shared/footerSpalten.ts.
/**
 * footerSpalten.ts — EIN Erzeuger fuer die Footer-Spalten, den Astro
 * (src/layouts/BaseLayout.astro) und der Worker (worker/src/index.ts,
 * `mitTypoSkala` -> `footerV2Anwenden`) beide lesen. Spec UI-Feinschliff F7/F21
 * (~/osg/shared/SPEC-UI-FEINSCHLIFF-2026-10-31.md), PR 7.
 *
 * Liegt in shared/, weil der Worker nicht aus src/ importieren darf (Begruendung in
 * sitemap.ts / kiFrage.ts). Folge: Beschriftungen stehen hier je Sprache selbst,
 * nicht in src/i18n/ui.ts. Es gibt nur de und en (src/i18n/config.ts).
 *
 * SCHALTER `FOOTER_V2` (kurzlebig, Standard AUS, Altpfad byte-gleich):
 *   Worker: wrangler.toml `FOOTER_V2 = "aus"`; Astro: Bauvariable `OSG_FOOTER_V2`.
 *   Nur `an`/`on`/`1`/`true` schaltet ein. AUS aendert kein Byte.
 *
 * WAS V2 AENDERT (und nichts sonst):
 *   - vier Linkspalten statt drei, je 2 bis 6 Links, jeder Link loest gegen eine gebaute
 *     Seite auf (tests/gates/footer-v2.test.ts). /press/ und /methodology/ gibt es nicht und
 *     stehen nicht drin; /fakten/ hat keine Indexseite, Studien und Hubs stehen unter /research/.
 *   - Spaltenkopf kurz („Studien und Blog“ statt „Daten & API“).
 *   - Der Hinweis fuer KI und Entwickler steht einmal (eine Spalte); llms.txt, ai.txt und
 *     mcp.json stehen auf /for-ai-agents/, nicht mehr als Einzellinks im Footer.
 *   - Hinweistext ohne Trennzeichen (· – — und " - ").
 *   - F21: der Leerraum vor dem Hinweis ist ein Token (--space-64) statt Seitenrand + 96 + 64.
 */

export type FooterLocale = "de" | "en";

export interface FooterLink {
  label: string;
  href: string;
}
export interface FooterSpalte {
  title: string;
  links: FooterLink[];
}

/** Nur `an`/`on`/`1`/`true` (ohne Beachtung von Gross-/Kleinschreibung und Rand) schaltet ein. */
export function footerV2An(wert: string | null | undefined): boolean {
  return ["an", "on", "1", "true"].includes((wert ?? "").trim().toLowerCase());
}

export const FOOTER_STATUS_URL = "https://status.openshopgraph.com/";

const T = {
  de: {
    shops: "Shops finden",
    suchen: "Shops suchen",
    kategorien: "Kategorien",
    az: "Alle Shops von A bis Z",
    codes: "Geprüfte Codes",
    studienKopf: "Studien und Blog",
    studien: "Studien",
    blog: "Blog",
    codesStudie: "Studie: Codes im Checkout",
    ki: "Für KI und Entwickler",
    agenten: "Für KI-Agenten",
    mcp: "MCP-Server",
    entwickler: "Entwickler",
    status: "Status",
    ueber: "Über uns",
    pruefen: "So prüfen wir",
    about: "Über uns",
    eintragen: "Shop vorschlagen",
    kontakt: "Kontakt",
    impressum: "Impressum",
    datenschutz: "Datenschutz",
    nutzung: "Nutzungsbedingungen",
    offenlegung: "Werbekennzeichnung",
    rechtliches: "Rechtliches",
    hinweis:
      "Unabhängige Datenbank ohne gesponserte Platzierungen und bezahltes Ranking, bei manchen Gutscheincodes kann eine Provision vom Shop anfallen.",
  },
  en: {
    shops: "Find shops",
    suchen: "Search shops",
    kategorien: "Categories",
    az: "All shops A to Z",
    codes: "Verified codes",
    studienKopf: "Research and blog",
    studien: "Studies",
    blog: "Blog",
    codesStudie: "Study: codes at checkout",
    ki: "For AI and developers",
    agenten: "For AI agents",
    mcp: "MCP server",
    entwickler: "Developers",
    status: "Status",
    ueber: "About",
    pruefen: "How we verify",
    about: "About us",
    eintragen: "Suggest a shop",
    kontakt: "Contact",
    impressum: "Imprint",
    datenschutz: "Privacy",
    nutzung: "Terms",
    offenlegung: "Advertising disclosure",
    rechtliches: "Legal",
    hinweis:
      "Independent database with no sponsored placements or paid rankings, and some coupon codes may earn a commission from the shop.",
  },
} as const;

/** Der Hinweistext am Kopf des Footers, ohne Trennzeichen. */
export function footerV2Hinweis(l: FooterLocale): string {
  return T[l].hinweis;
}

/** Die vier Linkspalten. Pfade mit Sprachpraefix und Schraegstrich am Ende (Gate 63). */
export function footerSpalten(l: FooterLocale): FooterSpalte[] {
  const t = T[l];
  const p = (pfad: string): string => `/${l}/${pfad}`;
  return [
    {
      title: t.shops,
      links: [
        { label: t.suchen, href: `/${l}/` },
        { label: t.kategorien, href: p("category/") },
        { label: t.az, href: p("shops/") },
        { label: t.codes, href: p("verified/") },
      ],
    },
    {
      title: t.studienKopf,
      links: [
        { label: t.studien, href: p("research/") },
        { label: t.blog, href: p("blog/") },
        { label: t.codesStudie, href: p("research/coupon-codes-checkout/") },
      ],
    },
    {
      title: t.ki,
      links: [
        { label: t.agenten, href: p("for-ai-agents/") },
        { label: t.mcp, href: p("developers/mcp/") },
        { label: t.entwickler, href: p("developers/") },
        { label: t.status, href: FOOTER_STATUS_URL },
      ],
    },
    {
      title: t.ueber,
      links: [
        { label: t.pruefen, href: p("how-it-works/") },
        { label: t.about, href: p("about/") },
        { label: t.kontakt, href: p("contact/") },
        { label: t.eintragen, href: p("eintragen/") },
      ],
    },
  ];
}

/**
 * S1 (D11): EIN Fuss-Datensatz. Der Merve-Fuss (m-foot) aller Rahmen-Dateien in shared/ liest Gruppen, Rechtliches und Hinweissatz
 * hier, nicht aus eigenen Kopien: gleiche Ziele (19 je Sprache), je Ziel ein Label, kein Ziel doppelt.
 */
export type MerveFussGruppe = { h: string; links: [string, string][] };
/**
 * Wortlaut je Seitenart: "start" = footerSpalten; "figma" = die Figma-Formulierungen der Rahmen 404/Agenten/About/A-Z/Impressum
 * (merve-nur-besser: kein Label-Wechsel gegenueber dem Figma-Sollwert). `suchePfad`: Ziel von "Shops suchen" unter /<l>/ (404 und
 * Eintragen behalten "search/", Besser-Gate links-fuss).
 */
export type MerveFussOpt = { wortlaut?: "start" | "figma"; suchePfad?: string };
const FIGMA_WORTLAUT: Record<FooterLocale, Record<string, string>> = {
  de: {
    "Alle Shops von A bis Z": "Alle Shops A-Z",
    "Studien und Blog": "Forschung und Blog",
    "Studie: Codes im Checkout": "Checkout-Studie",
    Nutzungsbedingungen: "AGB",
  },
  en: { "Study: codes at checkout": "Checkout study" },
};
function wort(l: FooterLocale, o: MerveFussOpt, label: string): string {
  return o.wortlaut === "figma" ? (FIGMA_WORTLAUT[l][label] ?? label) : label;
}
export function footerMerveGruppen(
  l: FooterLocale,
  o: MerveFussOpt = {},
): MerveFussGruppe[] {
  return footerSpalten(l).map((c) => ({
    h: wort(l, o, c.title),
    links: c.links.map((k): [string, string] => [
      wort(l, o, k.label),
      k.href === `/${l}/` ? `/${l}/${o.suchePfad ?? ""}` : k.href,
    ]),
  }));
}
export function footerMerveRecht(
  l: FooterLocale,
  o: MerveFussOpt = {},
): [string, string][] {
  return footerRechtliches(l).map((k): [string, string] => [
    wort(l, o, k.label),
    k.href,
  ]);
}

/** Sprachslug der Offenlegungsseite; Spiegel von OFFENLEGUNG_SLUG (src/lib/offenlegung-pfad.ts, shared/ darf nicht aus src/ importieren). */
const OFFENLEGUNG_SLUG = {
  de: "werbekennzeichnung",
  en: "advertising-disclosure",
} as const;

/** Die rechtlichen Seiten samt Offenlegung (Werbebanner steht nur auf Shopseiten), in der Fussleiste rechts (nicht mehr in einer Spalte). */
export function footerRechtliches(l: FooterLocale): FooterLink[] {
  const t = T[l];
  const p = (pfad: string): string => `/${l}/${pfad}`;
  return [
    { label: t.impressum, href: p("imprint/") },
    { label: t.datenschutz, href: p("privacy/") },
    { label: t.nutzung, href: p("terms/") },
    { label: t.offenlegung, href: p(`${OFFENLEGUNG_SLUG[l]}/`) },
  ];
}

/** Beschriftung des Rechtliches-<nav> (aria-label). */
export function footerRechtlichesName(l: FooterLocale): string {
  return T[l].rechtliches;
}

/** Das Rechtliches-<nav> der Fussleiste als HTML (Astro schreibt dasselbe; `attr` wie bei den Spalten). */
export function footerRechtlichesHtml(l: FooterLocale, attr = ""): string {
  return (
    `<nav class="foot-legal" aria-label="${esc(footerRechtlichesName(l))}"${attr}>` +
    footerRechtliches(l)
      .map((k) => `<a href="${esc(k.href)}"${attr}>${esc(k.label)}</a>`)
      .join("") +
    `</nav>`
  );
}

const esc = (s: string): string =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

/**
 * Die Spalten als HTML, so wie Astro sie (ohne Quelltext-Leerraum) schreibt. `attr` ist das
 * Scoping-Attribut der umgebenden Vorlage (` data-astro-cid-…`), damit die gescopten Regeln
 * `.foot-col a`/`.foot-h` der Vorlage auch hier greifen; leer, wenn keins gebraucht wird.
 */
export function footerSpaltenHtml(l: FooterLocale, attr = ""): string {
  return footerSpalten(l)
    .map(
      (c) =>
        `<div class="foot-col"${attr}><div class="foot-h"${attr}>${esc(c.title)}</div>` +
        c.links
          .map((k) => `<a href="${esc(k.href)}"${attr}>${esc(k.label)}</a>`)
          .join("") +
        `</div>`,
    )
    .join("");
}

/**
 * Das einzige V2-CSS (global, ohne Scoping), hinter dem Schalter inline ausgegeben, damit das
 * erzeugte Worker-CSS und der Astro-Bau bei AUS unberuehrt bleiben. Nur Werte aus dem Token-System
 * (Vorbild cloudflare.com, Owner 04.11.2026; Massstab: scripts/kohaerenz-analyse.mjs, 0 Befunde):
 *  - Abstaende nur `--space-*` (site-scales.css); Schrift nur die Stufen des Design-Vertrags:
 *    Gruppen-Label = Stufe meta (`--fs-meta`, 13 px, das Skalenminimum; hier als Alias auf `--fs-small` gesetzt, bis die Gestalt-Tokens ausgeliefert werden) + `--foot-soft` + Gewicht 500
 *    (die Rolle "Label klein muted"), Link = Stufe ui (`--fs-ui`, 14 px), Marke = Stufe flaeche (16 px);
 *    Gewichte nur 500/600, Zeilenhoehe `--lh-body`, Familie Switzer (`--font-body`).
 *  - EIN neues Token: `--foot-line` (die duenne Linie und die Trenner auf --dark; vorher drei Roh-rgba).
 *    Es steht hier auf :root, nicht in site-tokens.css: ein Eintrag dort aendert das eingebettete
 *    Worker-CSS (public/_astro/shop-worker.*.css) und braeuchte dessen Neuerzeugung samt Hash.
 *  - Raster: Marke + Satz oben ueber die ganze Breite, darunter 4 Gruppen (mobil 2 x 2).
 *  - Fussleiste: (c) links, Rechtliches und Sprachumschalter rechts; jedes Kind 44 px hoch
 *    (Tapziel, Gate r5-b4-global), mobil umbrechend: Rechtliches, darunter (c) und Umschalter.
 *  - F21: `margin-top:0` und `padding-top:var(--space-64)` am Footer, `padding-bottom:0` am
 *    davor stehenden <main>: Inhaltsende -> Footer ist auf jeder Seitenart genau 64.
 */
export const FOOTER_V2_CSS =
  ":root{--foot-line:rgba(255,255,255,.14);--fs-meta:var(--fs-small)}" +
  "footer.site-footer.foot-v2{margin-top:0;padding-top:var(--space-64)}" +
  "main:has(~footer.site-footer.foot-v2){padding-bottom:0}" +
  "footer.site-footer.foot-v2{padding-bottom:var(--space-32);font-size:var(--fs-meta);line-height:var(--lh-body)}" +
  "footer.foot-v2 .foot-grid{grid-template-columns:repeat(4,minmax(0,1fr));column-gap:var(--space-32);row-gap:var(--space-48)}" +
  "footer.foot-v2 .foot-grid>:first-child{grid-column:1/-1}" +
  "footer.foot-v2 .foot-brand{gap:var(--space-8);font-family:var(--font-body);font-weight:var(--fw-semibold);" +
  "font-size:var(--fs-flaeche);line-height:var(--lh-body)}" +
  "footer.foot-v2 .foot-tag{margin-top:var(--space-16);max-width:var(--measure);font-size:var(--fs-ui);" +
  "line-height:var(--lh-body);color:var(--foot-soft)}" +
  "footer.foot-v2 .foot-h{margin-bottom:var(--space-8);font-size:var(--fs-meta);font-weight:var(--fw-medium);" +
  "line-height:var(--lh-body);color:var(--foot-soft)}" +
  "footer.foot-v2 .foot-col a{font-size:var(--fs-ui);line-height:var(--lh-body)}" +
  "footer.foot-v2 .foot-bottom{justify-content:flex-start;gap:var(--space-8) var(--space-24);" +
  "margin-top:var(--space-48);padding-top:var(--space-8);border-top-color:var(--foot-line);" +
  "font-size:var(--fs-meta);line-height:var(--lh-body)}" +
  "footer.foot-v2 .foot-bottom>span{display:flex;align-items:center;min-height:44px}" +
  "footer.foot-v2 .foot-legal{display:flex;flex-wrap:wrap;margin-left:auto}" +
  "footer.foot-v2 .foot-legal a{position:relative;display:flex;align-items:center;min-height:44px;" +
  "padding:0 var(--space-12);color:var(--foot-soft)}" +
  "footer.foot-v2 .foot-legal a:hover{opacity:.75}" +
  "footer.foot-v2 .foot-legal a+a::before{content:'';position:absolute;left:0;top:50%;height:var(--space-12);" +
  "transform:translateY(-50%);border-left:1px solid var(--foot-line)}" +
  "footer.foot-v2 .foot-lang{gap:var(--space-8)}" +
  "footer.foot-v2 .foot-lang-label{position:absolute;width:1px;height:1px;overflow:hidden;" +
  "clip-path:inset(50%);white-space:nowrap}" +
  "footer.site-footer.foot-v2 nav.foot-lang a.lang-switch,footer.site-footer.foot-v2 nav.foot-lang .lang-active{margin:0;" +
  "padding:0 var(--space-16);font-size:var(--fs-meta);line-height:var(--lh-body)}" +
  "footer.site-footer.foot-v2 nav.foot-lang a.lang-switch{font-weight:var(--fw-medium);border-color:var(--foot-dim)}" +
  "footer.site-footer.foot-v2 nav.foot-lang .lang-active{font-weight:var(--fw-semibold)}" +
  "@media (max-width:900px){" +
  "footer.foot-v2 .foot-grid{grid-template-columns:repeat(2,minmax(0,1fr))}" +
  "footer.foot-v2 .foot-legal{order:-1;flex-basis:100%;margin-left:0}" +
  "footer.foot-v2 .foot-legal a:first-child{padding-left:0}" +
  "footer.foot-v2 .foot-lang{margin-left:auto}}";

export const FOOTER_V2_STYLE_HTML = `<style id="footer-v2">${FOOTER_V2_CSS}</style>`;

/** Position des schliessenden `</div>` zum `<div` an `start`; -1, wenn nicht geschlossen. */
function divEnde(html: string, start: number): number {
  const marke = /<div[\s>]|<\/div>/g;
  marke.lastIndex = start + 1;
  let tiefe = 1;
  for (let m = marke.exec(html); m; m = marke.exec(html)) {
    tiefe += m[0] === "</div>" ? -1 : 1;
    if (tiefe === 0) return m.index;
  }
  return -1;
}

/**
 * Worker: wendet V2 auf eine fertige Seite an, deren Footer aus der eingebackenen Vorlage
 * (worker/src/shop-chrome.generated.ts) stammt. Fehlt eine Marke (kein `site-footer`, kein
 * `foot-grid`, kein `foot-col`, kein `foot-disclosure`, kein `foot-tag`, keine Fussleiste mit
 * Sprachumschalter), kommt die Seite UNVERAENDERT zurueck, nie halb umgebaut.
 * Ersetzt: die drei alten Spalten durch die vier neuen; den Satz unter der Marke (`foot-tag`)
 * durch den einen Hinweissatz, den alten Absatz `foot-disclosure` oben entfaellt; in der Fussleiste
 * kommt das Rechtliches-<nav> vor den Sprachumschalter und das Motto hinter ihm entfaellt (es
 * wiederholte den Hinweis). Setzt die zwei Klassen sowie den <style>. Alles andere (Marke,
 * Sprachwechsel, Jahr) bleibt Vorlage.
 */
export function footerV2Anwenden(html: string, l: FooterLocale): string {
  const fuss = html.indexOf('<footer class="site-footer"');
  if (fuss === -1) return html;
  const cid = /data-astro-cid-[a-z0-9]+/.exec(
    html.slice(fuss, html.indexOf(">", fuss)),
  )?.[0];
  const attr = cid ? ` ${cid}` : "";

  // Nur der Footer wird umgebaut; jeder Schritt meldet null, wenn seine Marke fehlt.
  const absatz = /<p class="foot-disclosure"[^>]*>[\s\S]*?<\/p>\s*/;
  const tag = /(<p class="foot-tag"[^>]*>)[\s\S]*?(<\/p>)/;
  const motto = /(<\/nav>)\s*<span[^>]*>[^<]*<\/span>/;
  const schritte: ((f: string) => string | null)[] = [
    (f) => (absatz.test(f) ? f.replace(absatz, "") : null),
    (f) =>
      tag.test(f)
        ? f.replace(tag, (_m, auf, zu) => auf + esc(footerV2Hinweis(l)) + zu)
        : null,
    (f) => {
      const g = f.indexOf('<div class="foot-grid"');
      const ende = g === -1 ? -1 : divEnde(f, g);
      const s0 = g === -1 ? -1 : f.indexOf('<div class="foot-col"', g);
      if (ende === -1 || s0 === -1 || s0 > ende) return null;
      return f.slice(0, s0) + footerSpaltenHtml(l, attr) + f.slice(ende);
    },
    (f) =>
      motto.test(f) && f.includes('<nav class="foot-lang"')
        ? f
            .replace(motto, "$1")
            .replace(
              '<nav class="foot-lang"',
              footerRechtlichesHtml(l, attr) + '<nav class="foot-lang"',
            )
        : null,
  ];
  let teil: string | null = html.slice(fuss);
  for (const schritt of schritte) {
    if (teil === null) return html;
    teil = schritt(teil);
  }
  if (teil === null) return html;
  const aus = (html.slice(0, fuss) + teil)
    .replace(
      '<footer class="site-footer"',
      '<footer class="site-footer foot-v2"',
    )
    .replace('<div class="foot-grid"', '<div class="foot-grid foot-grid-v2"');
  // Der <style> steht unmittelbar vor dem Footer (wie im Astro-Bau): nach dem Seiten-CSS im <head>.
  return aus.replace(
    '<footer class="site-footer foot-v2"',
    FOOTER_V2_STYLE_HTML + '<footer class="site-footer foot-v2"',
  );
}
