/** @type {import('next').NextConfig} */
const nextConfig = {
  // Keep the local development cache separate from the checked-in .next output.
  distDir: process.env.NODE_ENV === 'development' ? '.next-dev' : '.next',
  reactStrictMode: true,
  images: {
    unoptimized: true
  }
};

export default nextConfig;
