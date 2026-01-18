import { DynamicSearch } from '@/components/DynamicSearch'
import TracklistTable from '@/components/TracklistTable'
import { ITrack } from '@/interfaces/track'
import { getPlaylist } from '@/lib/dal/playlist.action'
import { getLikedSongs } from '@/lib/dal/track.action'
import { LibraryRootItem, LibraryTrackItem } from '@/lib/parseSpotifyItems'
import { spotifyFetch } from '@/lib/spotify.server'
import { redirect } from 'next/navigation'
import { PlaylistTopSection } from './components/PlaylistTopSection'

interface PageProps {
	params: { id: string }
	searchParams: { liked: string }
}

export default async function PlaylistPage({ params }: PageProps) {
	const { id } = await params
	const playlist = await getPlaylist(id)

	if (!playlist) redirect('/')

	const liked = await getLikedSongs()
	const likedMap = new Map(liked.map((l) => [l.trackId, l.likedAt]))
	let tracks: (ITrack & LibraryTrackItem)[] | undefined = []

	if (playlist.source === 'local') {
		const trackIds = playlist.tracks.slice(0,100)?.map((t) => t.trackId).join(',')
		if (trackIds) {
			const { tracks: _tracks } = await spotifyFetch(`tracks?ids=${trackIds}`)
			tracks = _tracks.map((t: ITrack) => ({
				...t,
				likedAt: likedMap.get(t.id),
			}))
		}
	} else {
		tracks = playlist.tracks?.map((t: ITrack) => ({
			...t,
			likedAt: likedMap.get(t.id),
		}))
	}
	return (
		<div className='p-5 space-y-10'>
			<PlaylistTopSection playlistItem={{ ...playlist, tracks }} />
			{!(playlist.source === 'external') && (
				<div className='grid gap-3'>
					<h2 className='text-xl'>Let's find something for your playlist</h2>
					{playlist && playlist.playlist && (
						<DynamicSearch playlist={playlist.playlist as LibraryRootItem} />
					)}
				</div>
			)}
			<TracklistTable tracks={tracks} />
		</div>
	)
}
