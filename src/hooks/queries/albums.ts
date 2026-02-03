import { IAlbum } from '@/interfaces/albums'
import { getSavedAlbums } from '@/lib/dal/album.action'
import { spotifyClientFetch } from '@/lib/spotify.client'
import { useUser } from '@clerk/nextjs'
import { useQueries, useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'

export function useAlbum(id: string) {
	const { data: savedAlbums = [] } = useSavedAlbums()

	const savedMap = useMemo(
		() => new Map(savedAlbums.map((a) => [a.albumId, a.savedAt])),
		[savedAlbums]
	)

	return useQuery({
		queryKey: ['spotify', 'album', id],
		queryFn: async () => {
			const album = await spotifyClientFetch<IAlbum>(`/albums/${id}`)
			return {
				...album,
				savedAt: savedMap.get(album.id),
			}
		},
		enabled: !!id,
	})
}

export function useSavedAlbums() {
	const { isSignedIn, isLoaded } = useUser()

	return useQuery({
		queryFn: getSavedAlbums,
		queryKey: ['spotify', 'saved-albums'],
		enabled: isLoaded && isSignedIn,
	})
}

export function useAlbums(ids: string[]) {
	const { data: savedAlbums = [] } = useSavedAlbums()

	const savedMap = useMemo(
		() => new Map(savedAlbums.map((a) => [a.albumId, a.savedAt])),
		[savedAlbums],
	)

	const results = useQueries({
		queries: ids.map((id) => ({
			queryKey: ['spotify', 'album', id],
			queryFn: async () => {
				const album = await spotifyClientFetch<IAlbum>(`/albums/${id}`)
				return {
					...album,
					savedAt: savedMap.get(album.id),
				}
			},
			enabled: !!id && ids.length > 0,
		})),
	})

	return {
		data: results.map((result) => result.data).filter((d): d is NonNullable<typeof d> => d !== undefined),
		isPending: results.some((result) => result.isPending),
	}
}
