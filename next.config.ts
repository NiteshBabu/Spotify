import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
	/* config options here */
	reactCompiler: true,
	images: {
		remotePatterns: [
			{
				hostname: 'i.scdn.co',
			},
			{
				hostname: 'lh3.googleusercontent.com',
			},
		],
	},
	typescript: {
		ignoreBuildErrors : true
	}
}

export default nextConfig
