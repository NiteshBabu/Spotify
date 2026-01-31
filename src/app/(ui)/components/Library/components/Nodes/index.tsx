import { LibraryFolderItem, LibraryItemBase, parseSpotifyItem } from '@/lib/parseSpotifyItems'
import { useMemo } from 'react'
import FolderNodeContextMenu from '../NodeContextMenus/FolderNodeContextMenu'
import PlaylistNodeContextMenu from '../NodeContextMenus/PlaylistNodeContextMenu'
import TrackNodeContextMenu from '../NodeContextMenus/TrackNodeContextMenu'
import AlbumNode from './AlbumNode'
import ArtistNode from './ArtistNode'
import FolderNode from './FolderNode'
import PlaylistNode from './PlaylistNode'
import TrackNode from './TrackNode'

export default function Node({ node, folders = [] }: { node: LibraryItemBase; folders?: any[] }) {
	const parsedFolders = useMemo(
		() => folders.map((f) => parseSpotifyItem(f, 'folder')).filter((f): f is LibraryFolderItem => f !== null && f.type === 'folder'),
		[folders]
	)
	if (node.type === 'track')
		return (
			<TrackNodeContextMenu item={node}>
				<TrackNode node={node} />
			</TrackNodeContextMenu>
		)

	if (node.type === 'playlist')
		return (
			<PlaylistNodeContextMenu item={node} availableFolders={parsedFolders}>
				<PlaylistNode node={node} />
			</PlaylistNodeContextMenu>
		)
	
	if (node.type === 'folder')
		return (
			<FolderNodeContextMenu item={node} availableFolders={parsedFolders}>
				<FolderNode node={node} />
			</FolderNodeContextMenu>
		)
	
	if (node.type === 'album') return <AlbumNode node={node} />
	if (node.type === 'artist') return <ArtistNode node={node} />
}
