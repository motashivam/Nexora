import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // The customer CSV is read from disk at request time — make sure it is
  // traced into serverless bundles on deploy.
  outputFileTracingIncludes: {
    '/': ['./src/data/**'],
  },
};

export default nextConfig;
