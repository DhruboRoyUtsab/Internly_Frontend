import type { NextConfig } from 'next';
import { contentSecurityPolicy, securityHeaders } from './src/lib/security/headers';

const nextConfig: NextConfig = {
  // The Dockerfile sets this to "standalone". `next start` needs it unset.
  output: process.env.NEXT_OUTPUT === 'standalone' ? 'standalone' : undefined,
  reactCompiler: true,
  poweredByHeader: false,
  async headers() {
    const policy = contentSecurityPolicy(process.env.NODE_ENV === 'development');
    return [
      { source: '/:path*', headers: securityHeaders },
      // /api/backend sets its own, stricter policy.
      {
        source: '/((?!api/|_next/).*)',
        headers: [{ key: 'Content-Security-Policy', value: policy }],
      },
    ];
  },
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
