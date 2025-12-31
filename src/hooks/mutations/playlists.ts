import { IPlaylist } from '@/interfaces/playlists'
import {
	createPlaylist,
	deletePlaylist,
	followPlaylist,
	pinPlaylist,
	unfollowPlaylist,
	unpinPlaylist,
} from '@/lib/dal/playlist.action'
import { LibraryRootItem } from '@/lib/parseSpotifyItems'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { usePathname, useRouter } from 'next/navigation'
import { toast } from 'sonner'

// trying sonner promises
export function useCreatePlaylist() {
	const queryClient = useQueryClient()
	const router = useRouter()
	return () => {
		toast.promise(createPlaylist, {
			loading: 'Creating playlist...',
			success: (res) => {
				if (!res.id) {
					throw new Error('something went wrong')
				}

				router.push(`/playlists/${res.id}`)

				queryClient.setQueryData(['spotify', 'playlists'], (old: [] = []) => [
					res,
					...(old ?? []),
				])
				return `${res.name} Playlist created.`
			},
			error: 'Something went wrong.',
		})
	}
}
export function useDeletePlaylist() {
	const pathname = usePathname()
	const queryClient = useQueryClient()
	const router = useRouter()

	const { mutate } = useMutation({
		mutationFn: deletePlaylist,

		onMutate: async (id: string) => {
			await queryClient.cancelQueries({
				queryKey: ['spotify', 'playlists'],
			})

			const previous = queryClient.getQueryData<IPlaylist[]>([
				'spotify',
				'playlists',
			])

			queryClient.setQueryData<IPlaylist[]>(
				['spotify', 'playlists'],
				(old) => old?.filter((p) => p.id !== id) ?? []
			)

			return { previous, id }
		},
		onSuccess: (_data, _vars, context) => {
			toast.success('Playlist deleted successfully')
			if (pathname === `/playlists/${context?.id}`) {
				router.replace('/')
			}
		},
		onError: (_err, _vars, context) => {
			toast.error(_err.message)
			queryClient.setQueryData(['spotify', 'playlists'], context?.previous)
		},
	})

	return mutate
}

export function useFollowUnfollowPlaylist(
	playlist: LibraryRootItem & { type: 'playlist' },
	isFollowing: boolean | undefined
) {
	const queryClient = useQueryClient()
	return () => {
		toast.promise(
			() =>
				isFollowing ? unfollowPlaylist(playlist) : followPlaylist(playlist),
			{
				loading: 'Following playlist...',
				success: (res) => {
					if (!res || !res.ok) {
						throw new Error('something went wrong')
					}
					queryClient.setQueryData<LibraryRootItem & { type: 'playlist' }[]>(
						['spotify', 'playlists'],
						(old = []) =>
							isFollowing
								? old.filter((item) => item.id !== playlist.id)
								: [playlist, ...(old ?? [])]
					)
					return isFollowing ? 'Playlist unfollowed.' : 'Playlist followed'
				},
				error: 'Something went wrong.',
			}
		)
	}
}
export function usePinUnpinPlaylist(playlistId: string) {
	const queryClient = useQueryClient()
	const key = ['spotify', 'pinned-playlists']
	return useMutation({
		mutationFn: async (action: 'pin' | 'unpin') =>
			action === 'pin' ? pinPlaylist(playlistId) : unpinPlaylist(playlistId),
		onMutate: async (action) => {
			await queryClient.cancelQueries({
				queryKey: key,
			})

			const previous = queryClient.getQueryData<LibraryRootItem[]>(key)

			queryClient.setQueryData<LibraryRootItem[]>(key, (old = []) =>
				action === 'pin'
					? [{ id: playlistId, type: 'playlist' }, ...old]
					: old.filter((p) => p.id !== playlistId)
			)

			return { previous, action }
		},

		onSuccess: (_data, _vars, context) => {
			toast.success(
				context.action === 'pin'
					? 'Pinned successfully'
					: 'Unpinned successfully',
				{
					id: playlistId,
				}
			)
		},

		onError: (_err, _vars, context) => {
			if (context?.previous) {
				queryClient.setQueryData(key, context.previous)
			}
			toast.error(_err.message)
		},

		onSettled: () => {
			queryClient.invalidateQueries({
				queryKey: key,
			})
		},
	})
}
