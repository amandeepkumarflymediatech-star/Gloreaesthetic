import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  skipProxyUrlNormalize: true,
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
