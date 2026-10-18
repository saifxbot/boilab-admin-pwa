import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  /* config options here */
  // Allow an isolated build dir (used by the e2e server so it can coexist with
  // a developer's running `next dev`). Defaults to Next's standard `.next`.
  distDir: process.env.NEXT_DIST_DIR || '.next',
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
};

export default nextConfig;
