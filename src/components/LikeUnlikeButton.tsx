'use client'

import { tracksMutation } from '@/hooks/mutations'
import { ITrack } from '@/interfaces/track'
import { useUser } from '@clerk/nextjs'
import { HeartIcon } from 'lucide-react'
import { useRouter } from 'next/navigation'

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

	const router = useRouter()
	const { isSignedIn } = useUser()

	const toggleLike = tracksMutation.useLikeUnlikeToggle({
		id: track.id,
		label: track.name,
	})
	return (
		<button
			title={isLiked ? 'Unlike' : 'Like'}
			onClick={() => {
				if (!isSignedIn) {
					router.push('/sign-in')
					return
				}
				toggleLike.mutate(isLiked ? 'unlike' : 'like')
			}}
			disabled={toggleLike.isPending}
			className='cursor-pointer opacity-90 hover:scale-110 hover:opacity-100 duration-300'>
			<HeartIcon
				className={`${isLiked ? 'fill-red-500 stroke-red-500' : ''}`}
			/>
		</button>
	)
}
