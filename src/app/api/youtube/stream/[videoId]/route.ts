import { NextRequest, NextResponse } from 'next/server'
import Innertube from 'youtubei.js'

/**
 * YouTube Streaming URL API Endpoint
 * 
 * Returns a direct streaming URL for the given YouTube video ID
 * Uses youtubei.js to get audio-only stream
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

		// Initialize YouTube client
		const yt = await Innertube.create()

		// Get streaming data
		const info = await yt.getInfo(videoId)
    console.log({info})

		// Get best audio format
		const format = info.chooseFormat({
			type: 'audio',
			quality: 'best',
		})

		if (!format) {
			return NextResponse.json(
				{ error: 'No suitable audio format found' },
				{ status: 404 }
			)
		}

		// Decipher the URL if needed
		const streamUrl = format.decipher(yt.session.player)

		return NextResponse.json({
			url: streamUrl,
			format: {
				itag: format.itag,
				mimeType: format.mime_type,
				bitrate: format.bitrate,
				audioQuality: format.audio_quality,
				audioSampleRate: format.audio_sample_rate,
				audioChannels: format.audio_channels,
			},
			videoInfo: {
				title: info.basic_info.title,
				duration: info.basic_info.duration,
				author: info.basic_info.author,
			}
		})
	} catch (error) {
		console.error('YouTube streaming error:', error)
		
		return NextResponse.json(
			{ 
				error: 'Failed to get streaming URL',
				details: error instanceof Error ? error.message : 'Unknown error'
			},
			{ status: 500 }
		)
	}
}
