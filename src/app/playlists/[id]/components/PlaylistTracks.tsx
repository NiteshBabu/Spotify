'use client'

import TracklistTable from '@/components/TracklistTable'
import { tracksQuery } from '@/hooks/queries'

export default function PlaylistTracks({ trackIds }: { trackIds: string[] }) {
	const { data: tracks, isFetching } = tracksQuery.useTracks(trackIds.join(','))
	const { data: liked } =tracksQuery.useLikedSongs()
	return (
		<TracklistTable
			tracks={tracks?.tracks}
			likedSongs={liked ?? []}
			isFetching={isFetching}
		/>
	)
}
