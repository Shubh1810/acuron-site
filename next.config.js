/** @type {import('next').NextConfig} */
const nextConfig = {
  // trailingSlash: true,  // Removed to avoid 404s
  reactStrictMode: true,
  images: {
    unoptimized: process.env.NODE_ENV === 'development' ? true : false,  // Enable optimization for production builds
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048],
    imageSizes: [16, 32, 48, 64, 96, 128, 256],
    // `images.domains` is deprecated; remotePatterns is the replacement
    remotePatterns: [{ protocol: 'https', hostname: 'cdn.builder.io' }],
    formats: ['image/webp', 'image/avif'], // Modern formats for better compression
    minimumCacheTTL: 60, // Cache images for better performance
  },
  // Security headers
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'DENY'
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff'
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin'
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()'
          }
        ]
      },
      {
        source: '/api/(.*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'DENY'
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff'
          },
          {
            key: 'Cache-Control',
            value: 'no-store, no-cache, must-revalidate'
          }
        ]
      }
    ]
  }
}

module.exports = nextConfig; 