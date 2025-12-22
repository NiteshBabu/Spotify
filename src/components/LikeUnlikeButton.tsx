'use client'

import { ITrack } from '@/interfaces/track'
import { likeSong, unlikeSong } from '@/lib/user.action'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { HeartIcon } from 'lucide-react'
import { toast } from 'sonner'

export function LikeUnlikeButton({
	isLiked,
	track,
}: {
	isLiked: boolean
	track: ITrack
}) {
	const queryClient = useQueryClient()

	const toggleLike = useMutation({
		mutationFn: async () => {
			if (isLiked) return await unlikeSong(track.id)
			return await likeSong(track.id)
		},
		onMutate: async () => {
			// Optimistic update
			const previous = queryClient.getQueryData(['spotify', 'liked-songs'])

			queryClient.setQueryData(['spotify', 'liked-songs'], (old: any[]) => {
				if (old.includes(track.id)) return old.filter((id) => id != track.id)
				return [track.id, ...old]
			})
			return { previous }
		},
		onSuccess: () => {
			!isLiked
				? toast(`Unliked '${track.name}'`, {
						id: track.id,
				  })
				: toast.success(`Liked '${track.name}'`, {
						id: track.id,
				  })
		},
		onError: (_err, _ids, context) => {
			queryClient.setQueryData(['spotify', 'liked-songs'], context?.previous)
		},
	})

	if (isLiked === undefined)
		// return <HeartIcon className='fill-zinc-600 stroke-zinc-600 animate-pulse' />
		return <HeartIcon />
	return (
		<button onClick={() => toggleLike.mutate()}>
			<HeartIcon
				className={`cursor-pointer opacity-90 hover:scale-110 hover:opacity-100 duration-300 ${
					isLiked ? 'fill-red-500 stroke-red-500' : ''
				}`}
			/>
		</button>
	)
}
