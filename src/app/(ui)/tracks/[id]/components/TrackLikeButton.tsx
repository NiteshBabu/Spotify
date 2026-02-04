'use client'

import { LikeUnlikeButton } from '@/components/LikeUnlikeButton'
import { tracksQuery } from '@/hooks/queries'

interface TrackLikeButtonProps {
	trackId: string
}

export function TrackLikeButton({ trackId }: TrackLikeButtonProps) {
	const { data: track } = tracksQuery.useTrack(trackId)

	if (!track) return null

	return <LikeUnlikeButton track={track} isLiked={Boolean(track.likedAt)} />
}
