import { getLikedPlaylist } from '@/lib/dal/playlist.action'
import { likeSong, unlikeSong } from '@/lib/dal/track.action'
import { useUser } from '@clerk/nextjs'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'

export function useLikeUnlikeToggle(trackId: string) {
	const queryClient = useQueryClient()
	const key = ['spotify', 'liked-songs']
	const router = useRouter()
	const { isSignedIn, isLoaded } = useUser()

	return useMutation({
		mutationFn: async (action: 'like' | 'unlike') => {
			if (!isLoaded || !isSignedIn) {
				router.push('/sign-in')
				throw new Error('Please log in first!')
			}
			action === 'unlike' ? unlikeSong(trackId) : likeSong(trackId)
		},
		onMutate: async (action) => {
			await queryClient.cancelQueries({
				queryKey: key,
			})

			const previous = queryClient.getQueryData<string[]>(key) ?? []

			queryClient.setQueryData<string[]>(key, (old = []) =>
				action === 'unlike'
					? old.filter((id) => id !== trackId)
					: [trackId, ...old]
			)
			queryClient.setQueryData<Awaited<ReturnType<typeof getLikedPlaylist>>>(
				['spotify', 'liked-playlist'],
				(old) => {
					return action === 'unlike'
						? old && { ...old, trackCount: old.trackCount - 1 }
						: old && { ...old, trackCount: old.trackCount + 1 }
				}
			)

			return { previous, action }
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
				queryKey: key,
			})
			queryClient.invalidateQueries({
				queryKey: ['spotify', 'liked-playlist'],
			})
			const likedPlaylist = document.querySelector('#liked-playlist img')
			if (!likedPlaylist) return
			likedPlaylist.classList.add('scale-115', 'duration-300')
			setTimeout(
				() => likedPlaylist.classList.remove('scale-115', 'duration-300'),
				300
			)
		},

		onError: (err, _vars, context) => {
			if (context?.previous) {
				queryClient.setQueryData(key, context.previous)
			}

			toast.error(err.message)
		},
		onSettled: () => {
			queryClient.invalidateQueries({
				queryKey: key,
			})
		},
	})
}
