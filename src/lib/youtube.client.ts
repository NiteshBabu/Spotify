import { Innertube, Platform, type Types } from 'youtubei.js/web'

// Suppress YouTubeJS Text parsing warnings
const originalWarn = console.warn
console.warn = (...args: any[]) => {
	const message = args[0]?.toString() || ''
	if (message.includes('[YOUTUBEJS][Text]') || message.includes('Unable to find matching run')) {
		return // Suppress this specific warning
	}
	originalWarn.apply(console, args)
}

Platform.shim.eval = async (
	data: Types.BuildScriptResult,
	env: Record<string, Types.VMPrimative>
) => {
	const properties = []

	if (env.n) {
		properties.push(`n: exportedVars.nFunction("${env.n}")`)
	}

	if (env.sig) {
		properties.push(`sig: exportedVars.sigFunction("${env.sig}")`)
	}

	const code = `${data.output}\nreturn { ${properties.join(', ')} }`

	return new Function(code)()
}

let youtubeClient: Innertube | null = null

export async function getYouTubeClient() {
	if (!youtubeClient) {
		youtubeClient = await Innertube.create({
			generate_session_locally: true,
		})
	}
	return youtubeClient
}

export async function getStreamUrl(videoId: string): Promise<string> {
	const yt = await getYouTubeClient()

	let videoInfo = await yt.getInfo(videoId)


	if (!videoInfo.streaming_data) {
		throw new Error('No streaming data available for this video')
	}

	const format = videoInfo.streaming_data.formats?.[0]

	if (!format) {
		throw new Error('No formats available')
	}



	const url = await format.decipher(yt.session.player)

	if (!url) {
		throw new Error('No streaming URL available')
	}

	return url
}

/**
 * Get video info including title, duration, and author
 */
export async function getVideoInfo(videoId: string) {
	const yt = await getYouTubeClient()
	const info = await yt.getInfo(videoId, { client: 'ANDROID' })

	return {
		id: videoId,
		title: info.basic_info.title,
		duration: info.basic_info.duration,
		author: info.basic_info.author,
		thumbnail: info.basic_info.thumbnail?.[0]?.url,
	}
}
