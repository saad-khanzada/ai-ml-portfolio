import {projectId, dataset} from './sanity/env';
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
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
  images: {
    // Sanity's CDN performs resizing and format selection (see the loader).
    loader: 'custom',
    loaderFile: './sanity/lib/imageLoader.ts',
    // 75 for covers and cards, 80 for screenshots and diagrams (keeps text sharp).
    qualities: [75, 80],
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

export default nextConfig;
