/** @type {import('next').NextConfig} */
const nextConfig = {
  /* config options here */
  reactStrictMode: true,
  env: {
    CDN_API_URL: process.env.CDN_API_URL || 'http://localhost',
  },
};

export default nextConfig;
