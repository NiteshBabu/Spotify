'use client'

import SkeletonWrapper from '@/components/SkeletonWrapper'
import { SpotifyButton } from '@/components/ui/SpotifyButtons'
import { artistsMutation } from '@/hooks/mutations'
import { useFollowedArtists } from '@/hooks/queries/artists'
import { cn } from '@/lib/utils'
import { useUser } from '@clerk/nextjs'
import { useMemo, useState } from 'react'
import { IArtistExternal } from '../page'

export function ArtistFollowUnfollow({ artist }: { artist: IArtistExternal }) {
	const {isSignedIn} = useUser()

	const { data: followedArtists, isPending: followedArtistsIsPending } =
		useFollowedArtists()
	const followedArtistsSet = useMemo(
		() => new Set(followedArtists?.map((item) => item.artistId)),
		[followedArtists],
	)
	const [isFollowing, setIsFollowing] = useState(
		!!(artist?.id && followedArtistsSet.has(artist.id)),
	)

	const followUnfollowToggle = artistsMutation.useFollowUnfollowToggle(
		artist.id,
	)
	return (
		<SkeletonWrapper
			isFetching={followedArtistsIsPending}
			className='rounded-full w-[10ch]'>
			<SpotifyButton
				className={cn(isFollowing && 'bg-spotify outline-spotify')}
				buttonType='outline'
				onClick={() => {
					followUnfollowToggle.mutate(isFollowing ? 'unfollow' : 'follow')
					isSignedIn && setIsFollowing((old) => !old)
				}}
			// disabled={followUnfollowToggle.isPending}
			>
				{isFollowing ? 'Following' : 'Follow'}
			</SpotifyButton>
		</SkeletonWrapper>
	)
}
