import type { MetadataRoute } from 'next';

/**
 * PWA manifest. Icons and the Workbox service worker land in M6 (PWA polish);
 * this establishes installability metadata.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Boilab Admin',
    short_name: 'Boilab Admin',
    description: 'Boilab staff admin console',
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#0a0a0a',
    icons: [],
  };
}
