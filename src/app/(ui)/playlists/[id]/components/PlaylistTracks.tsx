'use client'

import TracklistTable from '@/components/TracklistTable'
import { ITrack } from '@/interfaces/track'

export default function PlaylistTracks({ tracks }: { tracks: ITrack[] }) {
	return <TracklistTable tracks={tracks} />
}
