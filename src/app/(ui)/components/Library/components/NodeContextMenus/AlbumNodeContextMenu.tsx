'use client'

import {
	ContextMenu,
	ContextMenuContent,
	ContextMenuItem,
	ContextMenuSeparator,
	ContextMenuTrigger,
} from '@/components/ui/context-menu'
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { albumsMutation } from '@/hooks/mutations'
import { albumsQuery } from '@/hooks/queries'
import { IAlbum } from '@/interfaces/albums'
import {
	CircleMinus,
	Link2Icon,
	PlusCircleIcon,
	ShareIcon
} from 'lucide-react'
import { ReactNode } from 'react'
import { toast } from 'sonner'

export default function AlbumNodeContextMenu({
	children,
	item,
	dropdown,
}: {
	children: ReactNode
	item: IAlbum
	dropdown?: boolean
}) {
	const { data: albumData } = albumsQuery.useAlbum(item.id)
	const isSaved = !!albumData?.savedAt
	const saveUnsaveAlbum = albumsMutation.useSaveUnsaveAlbum(item.id, isSaved)

	if (!item) return children

	const menuItems = [
		{
			label: isSaved ? 'Remove from your library' : 'Save to your library',
			icon: isSaved ? (
				<CircleMinus className='stroke-spotify' />
			) : (
				<PlusCircleIcon />
			),
			onClick: () => saveUnsaveAlbum.mutate(),
		},
		{
			type: 'separator',
		},
		{
			label: 'Share',
			icon: <ShareIcon />,
			onClick: async () => {
				await window.navigator.clipboard.writeText(
					`${window.location.origin}/albums/${item.id}`
				)
				toast.success('Link copied to clipboard', {
					id: item.id,
				})
			},
		},
		{
			label: 'Open on Spotify',
			icon: <Link2Icon />,
			onClick: () => {
				window.open(
					`https://open.spotify.com/album/${item.id}`,
					'_blank'
				)
			},
		},
	]

	const renderMenuItem = (menuItem: any, index: number): React.ReactNode => {
		if (!menuItem) return null
		if (menuItem.type === 'separator')
			return <ContextMenuSeparator key={index} />
		return (
			<ContextMenuItem
				key={index}
				onClick={menuItem.onClick}
				className='flex gap-2 cursor-pointer hover:bg-subtle-secondary'>
				{menuItem.icon}
				{menuItem.label}
			</ContextMenuItem>
		)
	}

	if (dropdown)
		return (
			<DropdownMenu>
				<DropdownMenuTrigger>{children}</DropdownMenuTrigger>
				<DropdownMenuContent className='min-w-52 w-fit bg-subtle whitespace-nowrap'>
					{menuItems.map((menuItem, index) => {
						if (!menuItem) return
						if (menuItem.type === 'separator')
							return <DropdownMenuSeparator key={index} />
						return (
							<DropdownMenuItem
								key={index}
								onClick={menuItem.onClick}
								className='flex gap-2 cursor-pointer hover:bg-subtle-secondary!'>
								{menuItem.icon}
								{menuItem.label}
							</DropdownMenuItem>
						)
					})}
				</DropdownMenuContent>
			</DropdownMenu>
		)

	return (
		<ContextMenu>
			<ContextMenuTrigger>{children}</ContextMenuTrigger>
			<ContextMenuContent className='min-w-52 w-fit bg-subtle whitespace-nowrap'>
				{menuItems.map((menuItem, index) => renderMenuItem(menuItem, index))}
			</ContextMenuContent>
		</ContextMenu>
	)
}
