export async function spotifyClientFetch<T>(path: string, external = false): Promise<T> {
	let res
	if (!external) {
		res = await fetch(`/api/spotify${path}`)
	}
	else {
		res = await fetch(`/api/spotify/external${path}`)
	}

	if (!res.ok) {
		throw new Error(`Spotify API error: ${res.status}`)
	}

	return res.json() as Promise<T>
}
