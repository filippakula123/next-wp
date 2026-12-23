import type { NextConfig } from "next";
import { legacyPaths } from "./lib/luzik-redirects";
import { metadataCrawlerPattern } from "./lib/luzik-crawlers";
import { withPageSlash } from "./lib/luzik-urls";
import imageRedirects from "./lib/luzik-image-redirects.json";

const wordpressUrlValue = process.env.WORDPRESS_URL;

if (!wordpressUrlValue) {
  throw new Error("Brakuje WORDPRESS_URL w pliku .env.local");
}

const wordpressUrl = new URL(wordpressUrlValue);
const isDevelopment = process.env.NODE_ENV === "development";
const previewHost = { type: "host", value: "[a-z0-9-]+\\.hostingersite\\.com" } as const;

if (
  wordpressUrl.protocol !== "http:" &&
  wordpressUrl.protocol !== "https:"
) {
  throw new Error("WORDPRESS_URL musi używać http lub https");
}

const nextConfig: NextConfig = {
  // Keep prerendering from flooding the shared WordPress hosting with requests.
  experimental: { cpus: 1, staticGenerationMaxConcurrency: 1, agentUpgrade: "security" },
  poweredByHeader: false,
  trailingSlash: true,
  // Keep the WordPress webhook and other API calls reachable without a redirect.
  skipTrailingSlashRedirect: true,
  htmlLimitedBots: metadataCrawlerPattern,
  images: {
    dangerouslyAllowLocalIP: isDevelopment,
    remotePatterns: [
      {
        protocol: wordpressUrl.protocol === "https:" ? "https" : "http",
        hostname: wordpressUrl.hostname,
        port: wordpressUrl.port,
        pathname: "/wp-content/uploads/**",
        search: "",
      },
    ],
  },

  async redirects() {
    return [
      { source: "/icon.svg", destination: "/icon.png", permanent: true },
      ...Object.entries(imageRedirects).map(([source, destination]) => ({ source, destination, permanent: true })),
      ...Object.entries(legacyPaths).map(([source, destination]) => ({ source, destination: withPageSlash(destination), permanent: true })),
      { source: "/sitemap_index.xml", destination: "/sitemap.xml", permanent: true },
      ...["post", "page", "project", "team", "testimonials", "service", "courses", "category", "local"].map(type => ({
        source: `/${type}-sitemap.xml`, destination: "/sitemap.xml", permanent: true,
      })),
      { source: "/faqs", destination: "/kursy-prawa-jazdy-kategorii-b/#pytania", permanent: true },
      { source: "/feed", destination: "/feed.xml", permanent: true },
      {
        source: "/admin",
        destination: new URL("/wp-admin", wordpressUrl).toString(),
        permanent: false,
      },
      // Anchoring the capture prevents Next's optional trailing slash match
      // from redirecting the destination back to itself.
      { source: "/:page((?!(?:api|_next|\\.well-known|wp-content|wp-json)(?:/|$))(?:[^/]+/)*[^/.]+$)", destination: "/:page/", permanent: true },
      { source: "/:file((?!\\.well-known(?:/|$))(?:[^/]+/)*[^/]+\\.\\w+)/", destination: "/:file", permanent: true },
    ];
  },
  // Keep the temporary hostname out of search, even while the deployment
  // already has the production canonical origin and indexing settings.
  async rewrites() {
    return {
      beforeFiles: [{ source: "/robots.txt", has: [previewHost], destination: "/preview-robots.txt" }],
      afterFiles: [], fallback: [],
    };
  },
  async headers() {
    return [{ source: "/:path*", has: [previewHost], headers: [
      { key: "X-Robots-Tag", value: "noindex, nofollow" },
    ] }, { source: "/luzik/ui-icons-:hash.svg", headers: [
      { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
    ] }, { source: "/luzik/fonts/:path*", headers: [
      { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
    ] }, { source: "/:path*", headers: [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "X-Frame-Options", value: "SAMEORIGIN" },
    ] }];
  },
};

export default nextConfig;
