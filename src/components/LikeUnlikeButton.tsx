'use client'

import { likeSong, unlikeSong } from '@/lib/user.action'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { HeartIcon } from 'lucide-react'
import { toast } from 'sonner'

export function LikeUnlikeButton({
	liked,
	trackId,
}: {
	liked: boolean
	trackId: string
}) {
	const queryClient = useQueryClient()

	const toggleLike = useMutation({
		mutationFn: async () => {
			if (liked) return await unlikeSong(trackId)
			return await likeSong(trackId)
		},
		onMutate: async () => {
			// Optimistic update
			queryClient.setQueryData(['spotify', 'liked-songs'], (old: any[]) => {
				if (old.includes(trackId)) return old.filter((id) => id != trackId)
				return [trackId, ...old]
			})
		},
		onSuccess: () => {
			!liked
				? toast("Didn't like it?")
				: toast.success('Nice choice, keep going!')
		},
		onError: (_err, _vars, ctx) => {
			queryClient.setQueryData(['spotify', 'liked-songs'], ctx?.prev)
		},
	})

	if (liked === undefined)
		// return <HeartIcon className='fill-zinc-600 stroke-zinc-600 animate-pulse' />
		return <HeartIcon  />
	return (
		<button onClick={() => toggleLike.mutate()}>
			<HeartIcon
				className={`cursor-pointer opacity-90 hover:scale-110 hover:opacity-100 duration-300 ${
					liked ? 'fill-red-500 stroke-red-500' : ''
				}`}
			/>
		</button>
	)
}
