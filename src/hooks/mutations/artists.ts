import { followArtist, unfollowArtist } from '@/lib/dal/artist.action'
import { useUser } from '@clerk/nextjs'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'

export function useFollowUnfollowToggle(id: string) {
	const queryClient = useQueryClient()
	const key = ['spotify', 'followed-artists']
	const { isSignedIn, isLoaded } = useUser()
	const router = useRouter()

	return useMutation({
		mutationFn: async (action: 'follow' | 'unfollow') => {
			if (!isLoaded || !isSignedIn) {
				router.push(`/sign-in?after_sign_in_url=${window.location.href}`)
				throw new Error("Please log in first!")
			}
			return action === 'follow' ? followArtist(id) : unfollowArtist(id)
		},

		onMutate: async (action) => {
			await queryClient.cancelQueries({
				queryKey: key,
			})

			const previous = queryClient.getQueryData<{ artistId: string }[]>(key) ?? []
			queryClient.setQueryData<{ artistId: string }[]>(key, (old = []) =>
				action === 'follow' 
					? [{ artistId: id }, ...old] 
					: old.filter((item) => item.artistId !== id)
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
				refetchType: 'none',
			})
		},
	})
}
