import { likeSong, unlikeSong } from '@/lib/dal/track.action'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

export function useLikeUnlikeToggle(
	item: {
		id: string
		label: string
	},
	isLiked: boolean
) {
	const queryClient = useQueryClient()
	const key = ['spotify', 'liked-songs']
	const { mutate } = useMutation({
		mutationFn: async () => {
			isLiked ? unlikeSong(item.id) : likeSong(item.id)
		},
		onMutate: async () => {
			const previous = queryClient.getQueryData<string[]>(key) ?? []

			queryClient.setQueryData<string[]>(key, (old = []) =>
				isLiked ? old.filter((id) => id !== item.id) : [item.id, ...old]
			)

			return { previous }
		},

		onSuccess: (_data, _vars) => {
			isLiked
				? toast.success(`Unliked Successfully`, { id: item.id })
				: toast.success(`Liked Successfully`, { id: item.id })
			queryClient.invalidateQueries({
				queryKey: key,
			})
			queryClient.invalidateQueries({
				queryKey: ['spotify', 'liked-playlist'],
			})
			const likedPlaylist = document.querySelector('#liked-playlist img')
			if (!likedPlaylist) return
			likedPlaylist.classList.add('scale-110', 'duration-300')
			setTimeout(
				() => likedPlaylist.classList.remove('scale-110', 'duration-300'),
				300
			)
		},

		onError: (_err, _vars, context) => {
			if (context?.previous) {
				queryClient.setQueryData(key, context.previous)
			}
		},
	})

	return mutate
}
