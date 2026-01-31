import { IPlaylist } from '@/interfaces/playlists'
import { ITrack } from '@/interfaces/track'
import {
	addToPlaylist,
	createPlaylist,
	deletePlaylist,
	followPlaylist,
	pinPlaylist,
	removeFromPlaylist,
	unfollowPlaylist,
	unpinPlaylist,
	updateFolder,
} from '@/lib/dal/playlist.action'
import { LibraryRootItem } from '@/lib/parseSpotifyItems'
import { useUser } from '@clerk/nextjs'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { usePathname, useRouter } from 'next/navigation'
import { toast } from 'sonner'

// trying sonner promises
export function useCreatePlaylist() {
	const { isSignedIn, isLoaded } = useUser()
	const queryClient = useQueryClient()
	const router = useRouter()

	return () => {
		if (!isSignedIn || !isLoaded) {
			toast.info('Please log in first!')
			router.push('/sign-in')
			return
		}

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
	const { isSignedIn, isLoaded } = useUser()
	const router = useRouter()

	return () => {
		if (!isSignedIn || !isLoaded) {
			router.push('/sign-in')
			return
		}
		toast.promise(
			() =>
				isFollowing ? unfollowPlaylist(playlist) : followPlaylist(playlist),
			{
				loading: isFollowing
					? 'Unfollowing Playlist...'
					: 'Following playlist...',
				success: (res) => {
					if (!res || !res.ok) {
						throw new Error('Something went wrong')
					}

					queryClient.invalidateQueries({
						queryKey: ["spotify", "playlists"]
					})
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
export function useInsertDeleteTrackInPlaylist() {
	const queryClient = useQueryClient()
	const key = ['spotify', 'playlists']
	const { isSignedIn, isLoaded } = useUser()
	const router = useRouter()

	return useMutation({
		mutationFn: async ({
			playlistId,
			track,
			action,
		}: {
			playlistId: string
			track: ITrack
			action: 'insert' | 'delete'
		}) => {
			if (!isSignedIn || !isLoaded) {
				toast.info('Please log in first!')
				router.push('/sign-in')
				return
			}

			return action === 'insert'
				? addToPlaylist(playlistId, track)
				: removeFromPlaylist(playlistId, track)
		},

		onSuccess: (_data, { playlistId, action }) => {
			queryClient.invalidateQueries({
				queryKey: key,
			})
			queryClient.invalidateQueries({
				queryKey: ['spotify', 'liked-playlist'],
			})

			const playlistEl = document.querySelector(
				`#library-playlist-${playlistId} img`
			)
			if (!playlistEl) return
			playlistEl.classList.add('scale-115', 'duration-300')
			setTimeout(
				() => playlistEl.classList.remove('scale-115', 'duration-300'),
				300
			)
			const playlist = queryClient
				.getQueryData<LibraryRootItem[]>(key)
				?.find((p) => p.id === playlistId)
			toast.custom(() => (
				<div className='flex playlist gap-3 items-center bg-white p-3 text-black rounded font-semibold'>
					{playlist && (
						<img src={playlist.image} className='w-8 aspect-square rounded' />
					)}
					{action === 'insert'
						? 'Nice choice keep going!'
						: "Didn't like it, we got plenty more!"}
				</div>
			))
		},

		onError: (err) => {
			toast.error(err.message)
		},
	})
}

export function useRenameFolder() {
	const queryClient = useQueryClient()

	return useMutation({
		mutationFn: async ({ id, name }: { id: string; name: string }) => {
			return updateFolder(id, { name })
		},
		onMutate: async ({ id, name }) => {
			await queryClient.cancelQueries({ queryKey: ['spotify', 'library'] })
			await queryClient.cancelQueries({ queryKey: ['spotify', 'folders'] })

			const previousAllItems = queryClient.getQueryData(['spotify', 'library'])
			const previousAllFolders = queryClient.getQueryData(['spotify', 'folders'])

			queryClient.setQueryData<any[]>(['spotify', 'library'], (old) => {
				if (!old) return old
				return old.map((item) =>
					item.id === id ? { ...item, name } : item
				)
			})

			queryClient.setQueryData<any[]>(['spotify', 'folders'], (old) => {
				if (!old) return old
				return old.map((folder) =>
					folder.id === id ? { ...folder, name } : folder
				)
			})

			return { previousAllItems, previousAllFolders }
		},
		onError: (_err, _vars, context) => {
			toast.error('Failed to rename folder')
			if (context?.previousAllItems) {
				queryClient.setQueryData(['spotify', 'library'], context.previousAllItems)
			}
			if (context?.previousAllFolders) {
				queryClient.setQueryData(['spotify', 'folders'], context.previousAllFolders)
			}
		},
		onSuccess: () => {
			toast.success('Folder renamed successfully')
		},
		onSettled: () => {
			queryClient.invalidateQueries({ queryKey: ['spotify', 'library'] })
			queryClient.invalidateQueries({ queryKey: ['spotify', 'folders'] })
		},
	})
}
