import {projectId, dataset} from './sanity/env';
import type { NextConfig } from "next";

// "route.server.ts" files need a Next.js server. The static build for Cloudflare
// Pages leaves them out; redirects and headers come from scripts/build-cloudflare.mjs.
const staticExport = process.env.STATIC_EXPORT === '1'

const nextConfig: NextConfig = {
  pageExtensions: staticExport ? ['tsx', 'ts'] : ['tsx', 'ts', 'server.ts'],
  ...(staticExport ? {output: 'export' as const} : serverRules()),
  poweredByHeader: false,
  images: {
    // Sanity's CDN performs resizing and format selection (see the loader).
    loader: 'custom',
    loaderFile: './sanity/lib/imageLoader.ts',
    // 85 for covers and cards, 90 for screenshots and diagrams (keeps text sharp).
    qualities: [85, 90],
    // More steps than the default, so a picture is never much larger than needed
    // (see lib/imageSizes.ts).
    imageSizes: [48, 64, 96, 128, 192, 256, 384, 480],
    deviceSizes: [640, 750, 828, 1080, 1200, 1440, 1600, 1920, 2400],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'cdn.sanity.io',
        port: '',
        pathname: `/images/${projectId}/${dataset}/*`,
        // Sanity generates variable sizing and crop query parameters.
      },
    ],
  },
};

function serverRules(): NextConfig {
  return {
    async redirects() {
      return [
        // Experience now lives on the About page.
        {source: '/experience', destination: '/about#experience', permanent: true},
        // Articles moved from /blog to /articles (Insights); keep old links working.
        {source: '/blog', destination: '/articles', permanent: true},
        {source: '/blog/:slug', destination: '/articles/:slug', permanent: true},
      ]
    },
    async headers() {
      return [
        {
          source: '/:path*',
          headers: [
            {key: 'X-Content-Type-Options', value: 'nosniff'},
            {key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin'},
          ],
        },
        {
          // Apply same-origin framing protection to all routes, including Studio.
          source: '/:path*',
          headers: [
            {key: 'X-Frame-Options', value: 'SAMEORIGIN'},
          ],
        },
        ...(process.env.VERCEL_ENV === 'preview'
          ? [{
              source: '/:path*',
              headers: [
                {key: 'X-Robots-Tag', value: 'noindex'},
              ],
            }]
          : []),
      ]
    },
  }
}

export default nextConfig;
