import { LibraryItemBase } from '@/lib/parseSpotifyItems'
import PlaylistNodeContextMenu from '../NodeContextMenus/PlaylistNodeContextMenu'
import TrackNodeContextMenu from '../NodeContextMenus/TrackNodeContextMenu'
import AlbumNode from './AlbumNode'
import ArtistNode from './ArtistNode'
import PlaylistNode from './PlaylistNode'
import TrackNode from './TrackNode'

export default function Node({ node }: { node: LibraryItemBase }) {
	if (node.type === 'track')
		return (
			<TrackNodeContextMenu item={node}>
				<TrackNode node={node} />
			</TrackNodeContextMenu>
		)

	if (node.type === 'playlist')
		return (
			<PlaylistNodeContextMenu item={node}>
				<PlaylistNode node={node} />
			</PlaylistNodeContextMenu>
		)
	if (node.type === 'album') return <AlbumNode node={node} />
	if (node.type === 'artist') return <ArtistNode node={node} />
}
