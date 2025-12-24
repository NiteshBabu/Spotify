'use client'

import { tracksMutation } from '@/hooks/mutations'
import { ITrack } from '@/interfaces/track'
import { HeartIcon } from 'lucide-react'

export function LikeUnlikeButton({
	track,
	isLiked,
}: {
	track: ITrack
	isLiked: boolean
}) {
	if (!track || isLiked === undefined)
		// return <HeartIcon className='fill-zinc-600 stroke-zinc-600 animate-pulse' />
		return <HeartIcon />
	const toggleLike = tracksMutation.useLikeUnlikeToggle(
		{ id: track.id, label: track.name },
		isLiked
	)

	return (
		<button title={isLiked ? 'Unlike' : 'Like'} onClick={() => toggleLike()}>
			<HeartIcon
				className={`cursor-pointer opacity-90 hover:scale-110 hover:opacity-100 duration-300 ${
					isLiked ? 'fill-red-500 stroke-red-500' : ''
				}`}
			/>
		</button>
	)
}
