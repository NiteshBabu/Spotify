import { IPlaylist } from '@/interfaces/playlists'
import { ITrack } from '@/interfaces/track'
import { getPlaylist } from '@/lib/dal/playlist.action'
import { LibraryRootItem, LibraryTrackItem } from '@/lib/parseSpotifyItems'
import { ExternalPlaylistTop } from './ExternalPlaylistTop'
import { LikedPlaylistTop } from './LikedPlaylistTop'
import { PlaylistEditor } from './PlaylistEditor'

export type PlaylistItem = {
	playlist: IPlaylist & LibraryRootItem
	tracks: (ITrack & LibraryTrackItem)[]
	user: Awaited<ReturnType<typeof getPlaylist>>['user']
	source: 'local' | 'external'
}

export function PlaylistTopSection({
	playlistItem: { playlist, tracks, user, source, color },
}: {
	playlistItem: PlaylistItem & { color: { hex: string } }
}) {
	if (playlist.isLiked)
		return (
			<LikedPlaylistTop playlistItem={{ playlist, tracks, user, source }} />
		)
	if (source === 'external')
		return (
			<ExternalPlaylistTop
				playlistItem={{ playlist, color, tracks, user, source }}
			/>
		)
	return (
		<PlaylistEditor
			playlistItem={{
				playlist,
				color,
				tracks,
				user,
				source,
			}}
		/>
	)
}
