import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
	/* config options here */
	reactCompiler: true,
	images: {
		remotePatterns: [
			{
				hostname: 'i.scdn.co',
			},
		],
	},
	typescript: {
		ignoreBuildErrors : true
	}
}

export default nextConfig
