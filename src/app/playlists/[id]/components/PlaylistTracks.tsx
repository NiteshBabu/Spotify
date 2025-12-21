'use client'

import TracklistTable from '@/components/TracklistTable'
import { useTracks } from '@/hooks/useSpotify'

export default function PlaylistTracks({ trackIds }: { trackIds: string[] }) {
	const { data: tracks, isFetching } = useTracks(trackIds.join(','))
	return <TracklistTable tracks={tracks?.tracks} />
}
