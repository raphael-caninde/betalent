/** @type {import('next').NextConfig} */

const nextConfig = {
	reactStrictMode: true,
	eslint: {
		ignoreDuringBuilds: true,
	},
	compiler: {
		styledComponents: true,
	},
  images: {
    formats: ['image/webp'],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**.us-east-2.amazonaws.com',
      },
    ],
  },
}

module.exports = nextConfig
