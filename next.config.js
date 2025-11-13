/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  webpack: (config, { isServer }) => {
    // Exclude figma-plugin directory from webpack compilation
    config.watchOptions = {
      ...config.watchOptions,
      ignored: ['**/node_modules/**', '**/figma-plugin/**'],
    };
    return config;
  },
  // Exclude figma-plugin from page generation
  pageExtensions: ['ts', 'tsx', 'js', 'jsx'],
}

module.exports = nextConfig