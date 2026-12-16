import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      // Rubriques renamed during the redesign (December 2026).
      { source: "/categorie/aides-etat", destination: "/categorie/aides-financement", permanent: true },
      { source: "/categorie/digitalisation", destination: "/categorie/gestion", permanent: true },
      { source: "/categorie/marketing", destination: "/categorie/visibilite", permanent: true },
      // Demo listings removed from the directory (December 2026).
      {
        source: "/annuaire/fiche/:slug(electricite-moreau|maconnerie-lefevre|menuiserie-dupont|peinture-bernard|plomberie-martin)",
        destination: "/annuaire",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
