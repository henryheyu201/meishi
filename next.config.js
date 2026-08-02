/** @type {import('next').NextConfig} */
const nextConfig = {
  // Keep development output separate so `next build` cannot corrupt a running dev server.
  distDir: process.env.NODE_ENV === "development" ? ".next-dev" : ".next",
  // Allow the DeepSeek API domain for server-side fetching
  images: {
    domains: [],
  },
};

module.exports = nextConfig;
