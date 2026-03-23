'use client'

import { tracksMutation } from '@/hooks/mutations'
import { ITrack } from '@/interfaces/track'
import { LibraryItemBase } from '@/lib/parseSpotifyItems'
import { HeartIcon, PlusCircleIcon } from 'lucide-react'
import { useEffect, useState } from 'react'
import { CheckIcon } from './icons'

export function LikeUnlikeButton({
	track,
	isLiked: _isLiked,
}: {
	track: ITrack | (LibraryItemBase & { type: 'track' })
	isLiked: boolean
}) {
	if (!track || _isLiked === undefined)
		// return <HeartIcon className='fill-zinc-600 stroke-zinc-600 animate-pulse' />
		return <HeartIcon />

	const [isLiked, setIsLiked] = useState(_isLiked)

	useEffect(() => setIsLiked(_isLiked), [_isLiked])

	const toggleLike = tracksMutation.useLikeUnlikeToggle(track.id)
	return (
		<button
			title={isLiked ? 'Unlike' : 'Like'}
			onClick={() => {
				setIsLiked((old) => !old)
				toggleLike.mutate({
					action: isLiked ? 'unlike' : 'like',
					cb: () => setIsLiked(_isLiked),
				})
			}}
			disabled={toggleLike.isPending}
			className='cursor-pointer opacity-90 hover:scale-105 hover:opacity-100 duration-300'>
			{isLiked ? (
				<CheckIcon
					className='fill-spotify md:size-6'
					size={18}
				/>
			) : (
				<PlusCircleIcon
					className='md:opacity-0 group-hover:opacity-60 hover:opacity-100 md:size-5'
					size={18}
				/>
			)}
		</button>
	)
}
