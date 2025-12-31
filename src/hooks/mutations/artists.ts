import { followArtist, unfollowArtist } from '@/lib/dal/artist.action'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

export function useFollowUnfollowToggle(id: string) {
	const queryClient = useQueryClient()
	const key = ['spotify', 'followed-artists']

	return useMutation({
		mutationFn: async (action: 'follow' | 'unfollow') => {
			return action === 'follow' ? followArtist(id) : unfollowArtist(id)
		},

		onMutate: async (action) => {
			await queryClient.cancelQueries({
				queryKey: key,
			})

			const previous = queryClient.getQueryData<string[]>(key) ?? []
			queryClient.setQueryData<string[]>(key, (old = []) =>
				action === 'follow' ? [id, ...old] : old.filter((_id) => _id !== id)
			)

			return { previous, action }
		},

		onSuccess: (_data, _vars, context) => {
			context.action === 'follow'
				? toast.success('Followed successfully', { id })
				: toast('Unfollowed successfully', { id })
		},

		onError: (_err, _vars, context) => {
			if (context?.previous) {
				queryClient.setQueryData(key, context.previous)
			}
			toast.error(_err.message, { id })
		},
		onSettled: () => {
			queryClient.invalidateQueries({
				queryKey: key,
			})
		},
	})
}
