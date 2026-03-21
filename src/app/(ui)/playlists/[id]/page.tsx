import { DynamicSearch } from '@/components/DynamicSearch'
import { SpotifyLoader } from '@/components/SpotifyLoader'
import TracklistTable from '@/components/TracklistTable'
import { ITrack } from '@/interfaces/track'
import { getPlaylist } from '@/lib/dal/playlist.action'
import { getLikedSongs } from '@/lib/dal/track.action'
import { musicFetch as spotifyFetch } from '@/lib/music.server'
import { LibraryRootItem, LibraryTrackItem } from '@/lib/parseSpotifyItems'
import { extractColorFromImageUrl } from '@/lib/utils.server'
import { redirect } from 'next/navigation'
import { Suspense } from 'react'
import { PlaylistTopSection } from './components/PlaylistTopSection'

interface PageProps {
	params: { id: string }
}
export default async function Page({ params }: PageProps) {
	const { id } = await params
	return (
		<Suspense
			fallback={
				<div className='grid place-content-center h-full'>
					<SpotifyLoader />
				</div>
			}>
			<PlaylistPage id={id} />
		</Suspense>
	)
}

async function PlaylistPage({ id }: { id: string }) {
	let playlist = await getPlaylist(id)
	if (!playlist) redirect('/')

	const liked = await getLikedSongs()
	const likedMap = new Map(liked.map((l) => [l.trackId, l.likedAt]))
	let tracks: (ITrack & LibraryTrackItem)[] | undefined = []
	const color = await extractColorFromImageUrl(playlist.playlist?.image?.startsWith('http') ? playlist.playlist.image : null)

	if (playlist.source === 'local') {
		const trackIds = (
			playlist.tracks as {
				playlistId: string
				trackId: string
				createdAt: Date
			}[]
		)
			.slice(0, 100)
			?.map((t) => t.trackId)
			.join(',')
		if (trackIds) {
			const { tracks: _tracks } = await spotifyFetch(`tracks?ids=${trackIds}`)
			console.log({tracks})
			tracks = _tracks
				.map((t: ITrack) => ({
					...t,
					likedAt: likedMap.get(t.id),
				}))
				.sort(
					(x: LibraryTrackItem, y: LibraryTrackItem) =>
						(y.likedAt?.getTime() ?? 0) - (x.likedAt?.getTime() ?? 0),
				)
		}
	} else {
		tracks = playlist.tracks?.map((t: ITrack) => ({
			...t,
			likedAt: likedMap.get(t.id),
		}))
	}

	return (
		<div className='relative space-y-5 md:space-y-10'>
			{playlist && tracks && (
				<PlaylistTopSection playlistItem={{ ...playlist, color, tracks }} />
			)}
			{!(playlist.source === 'external') && (
				<div className='grid gap-3 px-4 md:px-8'>
					<h2 className='text-xl'>Let's find something for your playlist</h2>
					{playlist && playlist.playlist && (
						<DynamicSearch playlist={playlist.playlist as LibraryRootItem} />
					)}
				</div>
			)}

			<div className='px-4 md:px-8 relative z-10'>
				{tracks && tracks.length > 0 ?
					<TracklistTable tracks={tracks} /> : <p className='text-center font-bold'>Songs will appear here</p>
				}
			</div>
		</div>
	)
}
