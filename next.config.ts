import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // The Dockerfile sets this to "standalone". `next start` needs it unset.
  output: process.env.NEXT_OUTPUT === 'standalone' ? 'standalone' : undefined,
  reactCompiler: true,
  // Enables forbidden(), which requireRole() uses to return a real 403 page.
  experimental: { authInterrupts: true },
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
