'use client'

import { SpotifyButton } from '@/components/ui/SpotifyButtons'
import { artistsMutation } from '@/hooks/mutations'
import { useFollowedArtists } from '@/hooks/queries/artists'
import { cn } from '@/lib/utils'
import { useMemo } from 'react'
import { IArtistExternal } from '../page'

export function ArtistFollowUnfollow({
	artist,
	initialIsFollowing
}: {
	artist: IArtistExternal
	initialIsFollowing?: boolean
}) {

	const { data: followedArtists } = useFollowedArtists()


	const isFollowing = useMemo(
		() => {
			if (followedArtists) {
				return followedArtists.some((item) => item.artistId === artist.id)
			}
			return initialIsFollowing ?? false
		},
		[followedArtists, artist?.id, initialIsFollowing],
	)

	const followUnfollowToggle = artistsMutation.useFollowUnfollowToggle(
		artist.id,
	)

	return (
		<SpotifyButton
			className={cn(isFollowing && 'bg-spotify outline-spotify')}
			buttonType='outline'
			onClick={() => {
				followUnfollowToggle.mutate(isFollowing ? 'unfollow' : 'follow')
			}}
		>
			{isFollowing ? 'Following' : 'Follow'}
		</SpotifyButton>
	)
}
