'use client'

import { useTracks } from '@/hooks/queries/others'
import { IEntityType } from '@/interfaces/spotify'
import { buildLibraryTree, filterTree, getPaneNodes } from '@/lib/buildLibrary'
import { LibraryModeIcons } from '@/lib/constants'
import { parseSpotifyItem } from '@/lib/parseSpotifyItems'
import { getPlaylists } from '@/lib/user.action'
import { useLibraryStore } from '@/store/library.store'
import { useQuery } from '@tanstack/react-query'
import {
    ExpandIcon,
    FolderIcon,
    LibraryIcon,
    Plus
} from 'lucide-react'
import { useMemo } from 'react'
import { CreatePlaylistPopup } from './components/CreatePlaylistPopup'
import { Filters } from './components/Filters'
import LibraryNode from './components/LibraryNode'
import LibraryContextMenu from './components/NodeContextMenus/LibraryContextMenu'

export interface IFilters {
	type: IEntityType
}

export type LibraryTreeNode =
	| {
			id: string
			type: 'folder'
			name: string
			parentId?: string | null
			position: number
			children: LibraryTreeNode[]
	  }
	| {
			id: string
			type: 'playlist'
			name: string
			parentId?: string | null
			position: number
	  }

export default function LibraryWithFolders() {
	const { pane, mode, search, setSearch, filter, orderBy } = useLibraryStore()

	const { data: liked } =tracksQuery.useLikedSongs()
	const playlistsQuery = useQuery({
		queryFn: getPlaylists,
		queryKey: ['spotify', 'playlists'],
	})

	const likedSongsQuery = useTracks(liked?.join(',') || '')

	const likedSongs = likedSongsQuery.data
		? likedSongsQuery.data.tracks.map((s) => parseSpotifyItem(s))
		: []
	const playlists = playlistsQuery.data
		? playlistsQuery.data.map((p) =>
				parseSpotifyItem({ ...p, type: 'playlist' })
		  )
		: []

	const tree = useMemo(() => {
		if (!playlistsQuery.data) return []
		console.log(playlistsQuery.data)
		return buildLibraryTree(playlistsQuery.data)
	}, [playlistsQuery.data])

	const filteredEntity = useMemo(
		() => filterTree(tree, search, filter),
		[tree, filter, search, orderBy]
	)
	console.log({ filteredEntity })
	const paneNodes = useMemo(
		() => getPaneNodes(tree, pane.parentId),
		[tree, pane.parentId]
	)
	return (
		<div className='h-full flex flex-col text-sm '>
			<div className='pr-4'>
				<div className='flex items-center justify-between mb-4'>
					<div className='flex items-center gap-2 font-semibold text-neutral-100'>
						{/* TODO: Toggle Panel */}
						<LibraryIcon size={18} />
						Your Library
					</div>

					<div className='flex items-center gap-2'>
						<button className='p-1 hover:bg-neutral-700 rounded-md'>
							<CreatePlaylistPopup trigger={<Plus size={18} />} />
						</button>

						<button className='p-1 hover:bg-neutral-700 rounded-md'>
							{/* TODO: Go To Liked Pages */}
							<ExpandIcon size={18} />
						</button>
					</div>
				</div>

				<Filters />

				<div className='flex items-center justify-between mb-2'>
					<input
						placeholder='Search in your library'
						type='search'
						className='bg-elevated rounded-sm px-3 py-2 outline-none'
						onChange={(e) => setSearch(e.target.value)}
						value={search}
					/>

					{/* TODO: Maybe Grid & List Item */}
					<LibraryContextMenu>
						<div className='flex items-center gap-1 opacity-60'>
							{orderBy} {LibraryModeIcons[mode]}
						</div>
					</LibraryContextMenu>
				</div>
			</div>

			<div className='overflow-y-auto flex-1 scrollbar-thin scrollbar-thumb-neutral-700 scrollbar-track-transparent space-y-1 -ml-2'>
				<LibraryNode
					id={'liked'}
					title='Liked Songs'
					subtitle='Playlist'
					type='likedSongs'
				/>

				{!likedSongsQuery.isFetching &&
				!playlistsQuery.isFetching &&
				filteredEntity.length <= 0 ? (
					filter ? (
						<p className='text-center opacity-60 text-sm font-bold my-5'>
							Please try changing filters
						</p>
					) : (
						<p className='text-center opacity-60 text-sm font-bold my-5'>
							It's so lonely here, please like something or create playlists.
						</p>
					)
				) : (
					''
				)}
				{/* <LibraryTree nodes={filteredEntity} /> */}
				<LibraryPane nodes={paneNodes} parentId={pane.parentId} />
			</div>
			{/* TODO: Spotify Like Folder Items */}
			{/* <FolderItem name='Party' playlistCount={10} />
			<FolderItem name='Wedding' playlistCount={3} /> */}
		</div>
	)
}

function LibraryTree({ nodes }: { nodes: LibraryTreeNode[] }) {
	return (
		<>
			{nodes.map((node) => (
				<LibraryNodeView key={node.id} node={node} />
			))}
		</>
	)
}

// function LibraryTreeNodeView({ node }: { node: LibraryTreeNode }) {
// 	if (node.type === 'liked') {
// 		return (
// 			<LibraryNode
// 				id='liked'
// 				title='Liked Songs'
// 				subtitle='Playlist'
// 				type='likedSongs'
// 			/>
// 		)
// 	}

// 	if (node.type === 'folder') {
// 		return (
// 			<div>
// 				<FolderItem node={node} />
// 				<div className='pl-4'>
// 					{node.children.map((child) => (
// 						<LibraryTreeNodeView key={child?.id} node={child} />
// 					))}
// 				</div>
// 			</div>
// 		)
// 	}

// 	// playlist
// 	return (
// 		<LibraryNode
// 			id={node.id}
// 			title={node.name}
// 			subtitle='Playlist'
// 			type='playlist'
// 		/>
// 	)
// }
function LibraryNodeView({ node }: { node: LibraryTreeNode }) {
	if (node.type === 'folder') {
		return <FolderRow node={node} />
	}

	return null
}

function LibraryPane({
	nodes,
	parentId,
}: {
	nodes: LibraryTreeNode[]
	parentId: string | null
}) {
	const goBack = useLibraryStore((s) => s.goBack)

	return (
		<>
			{parentId && (
				<button
					onClick={goBack}
					className='flex items-center gap-2 p-2 text-sm opacity-60'>
					← Back
				</button>
			)}

			{nodes.map((node) => (
				<LibraryNodeView key={node.id} node={node} />
			))}
		</>
	)
}
function FolderRow({ node }: { node: FolderNode }) {
	const openFolder = useLibraryStore((s) => s.openFolder)

	return (
		<div
			onClick={() => openFolder(node.id)}
			className='flex items-center gap-3 p-2 hover:bg-neutral-800 cursor-pointer'>
			<FolderIcon />
			{node.name}
		</div>
	)
}

function FolderItem({ node }) {
	const openFolder = useLibraryStore((s) => s.openFolder)

	return (
		<div
			onClick={() => openFolder(node.id)}
			className='cursor-pointer hover:bg-neutral-800 p-2 flex items-center gap-1'>
			<FolderIcon />
			{node.name}
		</div>
	)
}
