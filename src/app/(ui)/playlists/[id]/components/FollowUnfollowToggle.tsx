'use client'

import { SpotifyButton } from '@/components/ui/SpotifyButtons'
import { playlistsMutation } from '@/hooks/mutations'
import { playlistsQuery } from '@/hooks/queries'
import { CircleCheck, PlusCircleIcon } from 'lucide-react'

export const FollowUnfollow = ({ playlist }) => {
	const { data: playlists } = playlistsQuery.useMyPlaylists()
	const isFollowing = playlists?.some((p) => p.id === playlist.id)

	const followUnfollowPlaylistToggle =
		playlistsMutation.useFollowUnfollowPlaylist(playlist, isFollowing)

	return isFollowing ? (
		<SpotifyButton
			onClick={followUnfollowPlaylistToggle}
			className='hover:scale-105'>
			<CircleCheck size={40} className='fill-spotify stroke-background' />
		</SpotifyButton>
	) : (
		<SpotifyButton
			onClick={followUnfollowPlaylistToggle}
			className='opacity-60 hover:opacity-100 hover:scale-105'>
			<PlusCircleIcon size={40} />
		</SpotifyButton>
	)
}
