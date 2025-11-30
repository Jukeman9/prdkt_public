import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  images: {
    domains: ['generativelanguage.googleapis.com'],
  },

  // Add webpack optimization for chunk loading stability
  webpack: (config) => {
    config.optimization = {
      ...config.optimization,
      splitChunks: {
        ...config.optimization?.splitChunks,
        cacheGroups: {
          default: false,
          vendors: false,
          commons: {
            name: 'commons',
            chunks: 'all',
            minChunks: 2,
            maxInitialRequests: 25,
            minSize: 0,
          },
        },
      },
    };
    return config;
  },
};

export default nextConfig;
