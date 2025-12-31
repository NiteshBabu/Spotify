import { IAlbum } from '@/interfaces/albums'
import { IArtist } from '@/interfaces/artist'
import { IPlaylist } from '@/interfaces/playlists'
import { ITrack } from '@/interfaces/track'
import { spotifyClientFetch } from '@/lib/spotify.client'
import { useQuery } from '@tanstack/react-query'

export function useHomepage() {
	return useQuery({
		queryKey: ['spotify', 'homepage'],
		queryFn: () => spotifyClientFetch('/homepage'),
	})
}

export interface ISearchResponse {
	tracks?: { items: ITrack[] }
	playlists?: { items: IPlaylist[] }
	albums?: { items: IAlbum[] }
	artists?: { items: IArtist[] }
}
export function useSearch(q: string) {
	return useQuery<ISearchResponse>({
		queryKey: ['spotify', 'search', q],
		queryFn: () => spotifyClientFetch(`/search?q=${q}`),
		enabled: !!q,
	})
}
