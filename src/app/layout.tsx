import type { Metadata } from "next";
import { Outfit, Inter } from "next/font/google";
import Link from "next/link";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Hammer, Mail } from "lucide-react";
import { JsonLd } from "@/components/JsonLd";
import { CATEGORY_SLUGS, getCategoryLabel } from "@/lib/categories";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";
import "./globals.css";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  weight: ["600", "700", "800", "900"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: {
    default: `${SITE_NAME} : conseils, aides et digitalisation`,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  metadataBase: new URL(SITE_URL),
  // No `alternates.canonical` here on purpose: a canonical set on the root
  // layout is inherited by every page that does not override it, which would
  // point whole sections at the homepage. Each page declares its own.
  openGraph: {
    type: "website",
    locale: "fr_FR",
    siteName: SITE_NAME,
    title: `${SITE_NAME} : conseils, aides et digitalisation`,
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} : conseils, aides et digitalisation`,
    description: SITE_DESCRIPTION,
  },
};

const NAV_LINKS = [
  { href: "/blog", label: "Blog" },
  { href: "/guides", label: "Guides" },
  { href: "/annuaire", label: "Annuaire" },
  { href: "/a-propos", label: "À propos" },
];

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fr"
      className={`${outfit.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "Organization",
            name: SITE_NAME,
            url: SITE_URL,
            description: SITE_DESCRIPTION,
          }}
        />
        <header className="sticky top-0 z-40 border-b-2 border-border bg-background">
          <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
            <Link href="/" className="flex items-center gap-2.5">
              <span className="hard-shadow-sm flex h-10 w-10 items-center justify-center border-2 border-border bg-primary text-primary-foreground">
                <Hammer className="h-5 w-5" strokeWidth={2.5} />
              </span>
              <span className="font-display text-lg font-black uppercase tracking-tight">
                Journal des Artisans
              </span>
            </Link>
            <div className="hidden items-center gap-8 text-sm font-bold uppercase tracking-wide sm:flex">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-foreground transition-colors hover:text-primary"
                >
                  {link.label}
                </Link>
              ))}
            </div>
            <Link
              href="/contact"
              className="hard-shadow-sm hard-press inline-flex items-center gap-1.5 border-2 border-border bg-accent px-4 py-2 text-sm font-bold uppercase text-accent-foreground"
            >
              <Mail className="h-4 w-4" strokeWidth={2.5} />
              Contact
            </Link>
          </nav>
        </header>

        <div className="flex-1">{children}</div>

        <footer className="border-t-2 border-border bg-muted">
          <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center border-2 border-border bg-primary text-primary-foreground">
                    <Hammer className="h-4 w-4" strokeWidth={2.5} />
                  </span>
                  <span className="font-display text-base font-black uppercase">Journal des Artisans</span>
                </div>
                <p className="mt-3 max-w-sm text-sm text-muted-foreground">{SITE_DESCRIPTION}</p>
              </div>
              <div className="flex flex-wrap gap-10 text-sm">
                <div className="flex flex-col gap-2">
                  <span className="font-display font-bold uppercase tracking-wide text-foreground">Explorer</span>
                  {NAV_LINKS.map((link) => (
                    <Link key={link.href} href={link.href} className="text-muted-foreground hover:text-primary">
                      {link.label}
                    </Link>
                  ))}
                </div>
                <div className="flex flex-col gap-2">
                  <span className="font-display font-bold uppercase tracking-wide text-foreground">Thématiques</span>
                  {CATEGORY_SLUGS.map((slug) => (
                    <Link
                      key={slug}
                      href={`/categorie/${slug}`}
                      className="text-muted-foreground hover:text-primary"
                    >
                      {getCategoryLabel(slug)}
                    </Link>
                  ))}
                </div>
                <div className="flex flex-col gap-2">
                  <span className="font-display font-bold uppercase tracking-wide text-foreground">Contact</span>
                  <Link href="/contact" className="text-muted-foreground hover:text-primary">
                    Nous écrire
                  </Link>
                  <Link href="/a-propos" className="text-muted-foreground hover:text-primary">
                    Qui sommes-nous ?
                  </Link>
                </div>
              </div>
            </div>
            <div className="mt-8 flex flex-col gap-2 border-t-2 border-border pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
              <p>&copy; {new Date().getFullYear()} Journal des Artisans</p>
              <p>
                Site réalisé par{" "}
                <a href="https://legendweb.fr" className="font-bold text-foreground hover:text-primary" rel="noopener">
                  LegendWeb
                </a>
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
