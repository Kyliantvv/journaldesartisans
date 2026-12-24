import type { Metadata } from "next";
import { Manrope, Source_Serif_4 } from "next/font/google";
import Link from "next/link";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { JsonLd } from "@/components/JsonLd";
import { CATEGORY_SLUGS, getCategoryColor, getCategoryLabel } from "@/lib/categories";
import { hasPartners } from "@/lib/partners";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";
import "./globals.css";

const serif = Source_Serif_4({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: ["600", "700"],
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: {
    default: `${SITE_NAME} : aides, réglementation et gestion pour artisans`,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  metadataBase: new URL(SITE_URL),
  alternates: {
    types: { "application/rss+xml": [{ url: "/feed.xml", title: `${SITE_NAME} : derniers articles` }] },
  },
  // Lets Google show the large photo of an article in its results and in Discover.
  robots: { index: true, follow: true, "max-image-preview": "large" },
  // No `alternates.canonical` here on purpose: a canonical set on the root
  // layout is inherited by every page that does not override it, which would
  // point whole sections at the homepage. Each page declares its own.
  openGraph: {
    type: "website",
    locale: "fr_FR",
    siteName: SITE_NAME,
    title: `${SITE_NAME} : aides, réglementation et gestion pour artisans`,
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} : aides, réglementation et gestion pour artisans`,
    description: SITE_DESCRIPTION,
  },
};

/** Affiche « Partenaires » dans la barre du haut même sans fiche publiée. */
const PARTNERS_IN_MENU = true;

const NAV_LINKS = [
  { href: "/blog", label: "Articles" },
  { href: "/guides", label: "Guides" },
  { href: "/outils", label: "Outils" },
  { href: "/a-propos", label: "À propos" },
];

function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`font-display text-2xl font-bold tracking-tight ${className}`}>
      Journal <span className="text-accent">des Artisans</span>
    </span>
  );
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // The Partenaires section shows up in the footer only once a real partner exists.
  const showPartners = hasPartners();
  // Lien « Partenaires » dans la barre du haut. Mettre à false pour le recacher.
  const partnersInMenu = PARTNERS_IN_MENU || showPartners;
  return (
    <html lang="fr" className={`${serif.variable} ${manrope.variable} h-full antialiased`}>
      <body className="site-bg flex min-h-full flex-col text-foreground">
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "Organization",
            name: SITE_NAME,
            url: SITE_URL,
            description: SITE_DESCRIPTION,
            parentOrganization: { "@type": "Organization", name: "Legend Web", url: "https://legendweb.fr" },
          }}
        />
        <a
          href="#contenu"
          className="sr-only rounded-lg bg-accent font-bold text-accent-foreground focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:px-4 focus:py-2"
        >
          Aller au contenu
        </a>
        <header className="bg-primary text-primary-foreground">
          <nav className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
            <Link href="/" aria-label="Accueil du Journal des Artisans">
              <Logo />
            </Link>
            <div className="hidden items-center gap-7 text-[15px] font-semibold text-slate-300 md:flex">
              {NAV_LINKS.map((link) => (
                <Link key={link.href} href={link.href} className="transition-colors hover:text-white">
                  {link.label}
                </Link>
              ))}
              {partnersInMenu && (
                <Link href="/partenaires" className="transition-colors hover:text-white">
                  Partenaires
                </Link>
              )}
            </div>
            <Link
              href="/contact"
              className="rounded-lg bg-accent px-4 py-2 text-sm font-extrabold text-accent-foreground transition-opacity hover:opacity-90"
            >
              Contact
            </Link>
          </nav>
        </header>
        <div className="border-b border-primary/10 bg-white/55 backdrop-blur">
          <nav
            aria-label="Rubriques"
            className="mx-auto flex max-w-6xl overflow-x-auto px-4 sm:px-6"
          >
            {CATEGORY_SLUGS.map((slug) => {
              const color = getCategoryColor(slug);
              return (
                <Link
                  key={slug}
                  href={`/categorie/${slug}`}
                  className="shrink-0 border-b-[3px] px-4 py-3.5 text-sm font-bold transition-opacity hover:opacity-75"
                  style={{ color: color.text, borderColor: color.solid }}
                >
                  {getCategoryLabel(slug)}
                </Link>
              );
            })}
            {NAV_LINKS.slice(0, 3).map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="shrink-0 border-b-[3px] border-transparent px-4 py-3.5 text-sm font-bold text-muted-foreground md:hidden"
              >
                {link.label}
              </Link>
            ))}
            {partnersInMenu && (
              <Link
                href="/partenaires"
                className="shrink-0 border-b-[3px] border-transparent px-4 py-3.5 text-sm font-bold text-muted-foreground md:hidden"
              >
                Partenaires
              </Link>
            )}
          </nav>
        </div>

        <div id="contenu" tabIndex={-1} className="flex-1 outline-none">
          {children}
        </div>

        <footer className="bg-primary text-slate-300">
          <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
            <div className="flex flex-col gap-10 sm:flex-row sm:justify-between">
              <div className="max-w-sm">
                <Logo className="text-white" />
                <p className="mt-3 text-sm leading-relaxed">{SITE_DESCRIPTION}</p>
              </div>
              <div className="flex flex-wrap gap-12 text-sm">
                <div className="flex flex-col gap-2">
                  <span className="font-bold text-white">Rubriques</span>
                  {CATEGORY_SLUGS.map((slug) => (
                    <Link key={slug} href={`/categorie/${slug}`} className="hover:text-white">
                      {getCategoryLabel(slug)}
                    </Link>
                  ))}
                </div>
                <div className="flex flex-col gap-2">
                  <span className="font-bold text-white">Le journal</span>
                  {NAV_LINKS.map((link) => (
                    <Link key={link.href} href={link.href} className="hover:text-white">
                      {link.label}
                    </Link>
                  ))}
                  <Link href="/modeles" className="hover:text-white">
                    Modèles gratuits
                  </Link>
                  <Link href="/contact" className="hover:text-white">
                    Contact
                  </Link>
                  <Link href="/feed.xml" className="hover:text-white">
                    Flux RSS
                  </Link>
                  {showPartners && (
                    <Link href="/partenaires" className="hover:text-white">
                      Partenaires
                    </Link>
                  )}
                </div>
                <div className="flex flex-col gap-2">
                  <span className="font-bold text-white">Informations</span>
                  <Link href="/mentions-legales" className="hover:text-white">
                    Mentions légales
                  </Link>
                  <Link href="/confidentialite" className="hover:text-white">
                    Confidentialité
                  </Link>
                </div>
              </div>
            </div>
            <div className="mt-10 flex flex-col gap-2 border-t border-white/15 pt-6 text-xs sm:flex-row sm:justify-between">
              <p>&copy; {new Date().getFullYear()} Journal des Artisans</p>
              <p>
                Édité par{" "}
                <Link href="/a-propos" className="font-bold text-white hover:underline">
                  Legend Web
                </Link>
              </p>
            </div>
          </div>
        </footer>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
