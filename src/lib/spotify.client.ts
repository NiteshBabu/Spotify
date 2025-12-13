export async function spotifyClientFetch<T>(path: string): Promise<T> {
	const res = await fetch(`/api/spotify${path}`)

	if (!res.ok) {
		throw new Error(`Spotify API error: ${res.status}`)
	}

	return res.json() as Promise<T>
}
