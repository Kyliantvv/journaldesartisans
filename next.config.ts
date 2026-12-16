import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    // Rubriques renamed during the redesign (December 2026).
    return [
      { source: "/categorie/aides-etat", destination: "/categorie/aides-financement", permanent: true },
      { source: "/categorie/digitalisation", destination: "/categorie/gestion", permanent: true },
      { source: "/categorie/marketing", destination: "/categorie/visibilite", permanent: true },
    ];
  },
};

export default nextConfig;
