import { ITrack } from '@/interfaces/track'
import { spotifyFetch } from '@/lib/spotify.server'
import { MoreByArtists } from './components/MoreByArtists'
import { TrackAlbumSection } from './components/TrackAlbumSection'
import { TrackTopSection } from './components/TrackTopSection'

export default async function TrackPage({
	params,
}: {
	params: { id: string }
}) {
	const { id } = await params

	const track = await spotifyFetch<ITrack>(`/tracks/${id}`)

	return (
		<div>
			<TrackTopSection track={track} />

			<TrackAlbumSection
				albumId={track.album.id}
				albumName={track.album.name}
				albumImage={track.album?.images?.[0]?.url || 'https://placehold.co/300x300.png?text=Album'}
			/>

			<MoreByArtists artists={track.artists} />
		</div>
	)
}
