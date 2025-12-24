import { DynamicSearch } from '@/components/DynamicSearch'
import { getPlaylist } from '@/lib/user.action'
import { redirect } from 'next/navigation'
import { PlaylistEditor } from './components/PlaylistEditor'
import PlaylistTracks from './components/PlaylistTracks'

interface PageProps {
	params: { id: string }
}

export default async function PlaylistPage({ params }: PageProps) {
	const { id } = await params
	const { playlist, tracks } = await getPlaylist(id)

	if (!playlist) redirect('/')

	const trackIds = tracks.map((t) => t.trackId)

	return (
		<div className='h-full w-full p-6 flex flex-col gap-10'>
			<PlaylistEditor playlist={playlist} />
			<div className='grid gap-3'>
				<h2 className='text-xl'>Let's find something for your playlist</h2>
				<DynamicSearch playlistId={id} trackIds={trackIds} />
			</div>
			<PlaylistTracks trackIds={trackIds} />
		</div>
	)
}
