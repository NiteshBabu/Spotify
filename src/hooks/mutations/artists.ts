import { followArtist, unfollowArtist } from '@/lib/dal/artist.action'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

export function useFollowUnfollowToggle(id: string, isFollowing: boolean) {
	const queryClient = useQueryClient()
	const key = ['spotify', 'followed-artists']

	return useMutation({
		mutationFn: async () =>
			isFollowing ? unfollowArtist(id) : followArtist(id),

		onMutate: async () => {
			const previous = queryClient.getQueryData<string[]>(key) ?? []
			queryClient.setQueryData<string[]>(key, (old = []) =>
				isFollowing ? old.filter((_id) => _id !== id) : [id, ...old]
			)

			return { previous }
		},

		onSuccess: () => {
			isFollowing
				? toast('Unfollowed successfully', { id })
				: toast.success('Followed successfully', { id })

			queryClient.invalidateQueries({
				queryKey: key,
			})
		},

		onError: (_err, _vars, context) => {
			if (context?.previous) {
				queryClient.setQueryData(key, context.previous)
			}
		},
	})
}
