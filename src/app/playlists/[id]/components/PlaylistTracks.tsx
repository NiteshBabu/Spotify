'use client'

import TracklistTable from '@/components/TracklistTable'
import { useTracks } from '@/hooks/useSpotify'
import { getLikedSongs } from '@/lib/user.action'
import { useQuery } from '@tanstack/react-query'

export default function PlaylistTracks({ trackIds }: { trackIds: string[] }) {
	const { data: tracks, isFetching } = useTracks(trackIds.join(','))
	const { data: liked } = useQuery({
		queryFn: getLikedSongs,
		queryKey: ['spotify', 'liked-songs'],
	})
	return (
		<TracklistTable
			tracks={tracks?.tracks}
			likedSongs={liked ?? []}
			isFetching={isFetching}
		/>
	)
}
