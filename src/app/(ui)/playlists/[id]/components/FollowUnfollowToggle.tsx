'use client'

import { CheckIcon } from '@/components/icons'
import { SpotifyButton } from '@/components/ui/SpotifyButtons'
import { playlistsMutation } from '@/hooks/mutations'
import { playlistsQuery } from '@/hooks/queries'
import { LibraryRootItem } from '@/lib/parseSpotifyItems'
import { PlusCircleIcon } from 'lucide-react'

export const FollowUnfollow = ({
	playlist,
}: {
	playlist: LibraryRootItem & { type: 'playlist' }
}) => {
	const { data: playlists } = playlistsQuery.useMyPlaylists()
	const isFollowing = playlists?.some((p) => p.id === playlist.id)

	const followUnfollowPlaylistToggle =
		playlistsMutation.useFollowUnfollowPlaylist(playlist, isFollowing)

	return isFollowing ? (
		<SpotifyButton
			title={`Unfollow ${playlist.title ?? ''}`}
			onClick={() => followUnfollowPlaylistToggle.mutate()}
			className='hover:scale-105'>
			<CheckIcon size={40} className='fill-spotify' />
		</SpotifyButton>
	) : (
		<SpotifyButton
			title={`Follow ${playlist.title ?? ''}`}
			onClick={() => followUnfollowPlaylistToggle.mutate()}
			className='opacity-60 hover:opacity-100 hover:scale-105'>
			<PlusCircleIcon size={40} />
		</SpotifyButton>
	)
}
