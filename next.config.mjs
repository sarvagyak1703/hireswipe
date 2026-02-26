/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    // Prevent Next.js 14 from bundling pdf-parse — must be required by Node at runtime.
    // (Becomes the stable `serverExternalPackages` in Next.js 15)
    serverComponentsExternalPackages: ['pdf-parse'],
  },

  webpack: (config) => {
    config.resolve.alias.canvas = false;
    config.resolve.alias.encoding = false;
    return config;
  },
};

export default nextConfig;
