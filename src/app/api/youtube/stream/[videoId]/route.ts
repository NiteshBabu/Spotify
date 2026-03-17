import { NextRequest, NextResponse } from 'next/server'
import { Innertube } from 'youtubei.js/web'

/**
 * YouTube DASH Manifest API Endpoint
 * 
 * Returns a DASH manifest for the given YouTube video ID
 * Uses youtubei.js/web to generate DASH manifest with proxied URLs
 */
export async function GET(
	request: NextRequest,
	{ params }: { params: Promise<{ videoId: string }> }
) {
	try {
		const { videoId } = await params

		if (!videoId) {
			return NextResponse.json(
				{ error: 'Video ID is required' },
				{ status: 400 }
			)
		}

		// Initialize YouTube client with TV client for better streaming
		const innertube = await Innertube.create({
			generate_session_locally: true
		})

		// Try multiple clients for better compatibility
		let videoInfo
		try {
			// Try ANDROID client first (usually has best access to streaming data)
			videoInfo = await innertube.getInfo(videoId, { client: 'ANDROID' })
		} catch {
			try {
				// Fallback to TV client
				videoInfo = await innertube.getInfo(videoId, { client: 'TV' })
			} catch {
				// Last resort: default client
				videoInfo = await innertube.getInfo(videoId)
			}
		}

		// Check if streaming data is available
		if (!videoInfo.streaming_data) {
			throw new Error('Streaming data not available')
		}

		// Generate DASH manifest with URL transformation
		// Transform URLs to be proxied through our server to avoid CORS issues
		const manifest = await videoInfo.toDash({
			url_transformer: (url: URL) => {
				// For production, you should proxy these URLs through your server
				// For now, return the original URL
				// Example: return new URL(`/api/youtube/proxy?url=${encodeURIComponent(url.toString())}`, request.url)
				return url
			}
		})

		return NextResponse.json({
			manifest,
			videoInfo: {
				title: videoInfo.basic_info.title,
				duration: videoInfo.basic_info.duration,
				author: videoInfo.basic_info.author,
			}
		})
	} catch (error) {
		console.error('YouTube streaming error:', error)
		
		return NextResponse.json(
			{ 
				error: 'Failed to get DASH manifest',
				details: error instanceof Error ? error.message : 'Unknown error'
			},
			{ status: 500 }
		)
	}
}
