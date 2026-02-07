import nextIntlPlugin from 'next-intl/plugin'

const withNextIntl = nextIntlPlugin(
  './i18n.js'
)

if (process.argv[2] === 'build') {
  await import('@clickmax/environment')
}

/** @type {import('next').NextConfig} */
const nextConfig = withNextIntl({
  experimental: {
    appDir: true
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  transpilePackages: ['@clickmax/ui'],
  swcMinify: true,
  env,
})

export default nextConfig
