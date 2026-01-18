import { getLikedPlaylist } from '@/lib/dal/playlist.action'
import { likeSong, unlikeSong } from '@/lib/dal/track.action'
import { useUser } from '@clerk/nextjs'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'

export function useLikeUnlikeToggle(trackId: string) {
	const queryClient = useQueryClient()
	const likedSongKey = ['spotify', 'liked-songs']
	const likedPlaylistKey = ['spotify', 'liked-playlist']
	const router = useRouter()
	const { isSignedIn, isLoaded } = useUser()

	return useMutation({
		mutationFn: async ({
			action,
		}: {
			action: 'like' | 'unlike'
			cb: () => void
		}) => {
			if (!isLoaded || !isSignedIn) {
				router.push('/sign-in')
				throw new Error('Please log in first!')
			}
			action === 'unlike' ? unlikeSong(trackId) : likeSong(trackId)
		},
		onMutate: async ({ action }) => {
			await queryClient.cancelQueries({
				queryKey: likedSongKey,
			})

			const previousLikedSongs =
				queryClient.getQueryData<string[]>(likedSongKey) ?? []
			const previousLikedPlaylist =
				queryClient.getQueryData<string[]>(likedPlaylistKey) ?? []

			queryClient.setQueryData<string[]>(likedSongKey, (old = []) =>
				action === 'unlike'
					? old.filter((id) => id !== trackId)
					: [trackId, ...old]
			)
			queryClient.setQueryData<Awaited<ReturnType<typeof getLikedPlaylist>>>(
				likedPlaylistKey,
				(old) => {
					return action === 'unlike'
						? old && { ...old, trackCount: old.trackCount - 1 }
						: old && { ...old, trackCount: old.trackCount + 1 }
				}
			)

			return { previousLikedSongs, previousLikedPlaylist, action }
		},

		onSuccess: (_data, _vars, context) => {
			context.action === 'unlike'
				? toast.custom(
						() => (
							<div className='flex gap-2 items-center bg-white p-3 text-black rounded font-semibold'>
								<img
									src='/liked-songs.png'
									className='w-8 aspect-square rounded'
								/>
								Didn't like it? We got plenty more!
							</div>
						),
						{ id: trackId }
				  )
				: toast.custom(
						() => (
							<div className='flex gap-2 items-center bg-white p-3 text-black rounded font-semibold'>
								<img
									src='/liked-songs.png'
									className='w-8 aspect-square rounded'
								/>
								Nice choice keep going!
							</div>
						),

						{ id: trackId }
				  )
			queryClient.invalidateQueries({
				queryKey: likedSongKey,
			})
			queryClient.invalidateQueries({
				queryKey: likedPlaylistKey,
			})
			const likedPlaylist = document.querySelector('#liked-playlist img')
			if (!likedPlaylist) return
			likedPlaylist.classList.add('scale-115', 'duration-300')
			setTimeout(
				() => likedPlaylist.classList.remove('scale-115', 'duration-300'),
				300
			)
		},

		onError: (err, { cb, action }, context) => {
			if (context?.previousLikedSongs) {
				queryClient.setQueryData(likedSongKey, context.previousLikedSongs)
			}
			if (context?.previousLikedPlaylist) {
				queryClient.setQueryData(
					likedPlaylistKey,
					context.previousLikedPlaylist
				)
			}
			cb()
			toast.error(err.message)
		},
		onSettled: () => {
			queryClient.invalidateQueries({
				queryKey: likedSongKey,
			})
			queryClient.invalidateQueries({
				queryKey: likedPlaylistKey,
			})
		},
	})
}
