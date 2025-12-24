import { IAlbum } from '@/interfaces/albums'
import { spotifyClientFetch } from '@/lib/spotify.client'
import { useQuery } from '@tanstack/react-query'

export function useAlbum(id: string) {
	return useQuery<IAlbum>({
		queryKey: ['spotify', 'album', id],
		queryFn: () => spotifyClientFetch(`/albums/${id}`),
		enabled: !!id,
	})
}
