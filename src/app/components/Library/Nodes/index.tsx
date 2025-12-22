import { LibraryItemBase } from '@/lib/parseSpotifyItems'
import AlbumNode from './AlbumNode'
import PlaylistNode from './PlaylistNode'
import TrackNode from './TrackNode'

export default function Node({ node }: { node: LibraryItemBase }) {
	if (node.type === 'track') return <TrackNode node={node} />
	if (node.type === 'playlist') return <PlaylistNode node={node} />
	if (node.type === 'album') return <AlbumNode node={node} />
}
