'use client'

import AlbumNodeContextMenu from '@/app/(ui)/components/Library/components/NodeContextMenus/AlbumNodeContextMenu'
import { IAlbum } from '@/interfaces/albums'
import { EllipsisIcon } from 'lucide-react'

export function AlbumContextMenu({ album }: { album: IAlbum }) {
	return (
		<AlbumNodeContextMenu item={album} dropdown>
				<EllipsisIcon size={30} />
		</AlbumNodeContextMenu>
	)
}
