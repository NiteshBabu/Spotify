'use client'

import { tracksMutation } from '@/hooks/mutations'
import { ITrack } from '@/interfaces/track'
import { LibraryItemBase } from '@/lib/parseSpotifyItems'
import { useUser } from '@clerk/nextjs'
import { CheckCircle2Icon, HeartIcon, PlusCircleIcon } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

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

	const router = useRouter()
	const { isSignedIn } = useUser()
	const [isLiked, setIsLiked] = useState(_isLiked)

	useEffect(() => setIsLiked(_isLiked), [_isLiked])

	const toggleLike = tracksMutation.useLikeUnlikeToggle(track.id)
	return (
		<button
			title={isLiked ? 'Unlike' : 'Like'}
			onClick={() => {
				if (!isSignedIn) {
					router.push('/sign-in')
					return
				}
				setIsLiked((old) => !old)
				toggleLike.mutate({
					action: isLiked ? 'unlike' : 'like',
					cb: () => setIsLiked(_isLiked),
				})
			}}
			disabled={toggleLike.isPending}
			className='cursor-pointer opacity-90 hover:scale-105 hover:opacity-100 duration-300'>
			{isLiked ? (
				<CheckCircle2Icon
					className='fill-spotify stroke-subtle brightness-130'
					size={25}
				/>
			) : (
				<PlusCircleIcon
					className='opacity-0 group-hover:opacity-60 hover:opacity-100'
					size={20}
				/>
			)}
		</button>
	)
}
