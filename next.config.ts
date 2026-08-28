import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'export',
  basePath: '/Jeopardy-',
  assetPrefix: '/Jeopardy-/',
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
