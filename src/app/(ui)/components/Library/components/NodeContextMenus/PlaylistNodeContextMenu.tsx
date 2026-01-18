'use client'

import { Button } from '@/components/ui/button'
import {
	ContextMenu,
	ContextMenuContent,
	ContextMenuItem,
	ContextMenuSeparator,
	ContextMenuTrigger,
} from '@/components/ui/context-menu'
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from '@/components/ui/dialog'
import { playlistsMutation } from '@/hooks/mutations'
import { usePinUnpinPlaylist } from '@/hooks/mutations/playlists'
import { playlistsQuery } from '@/hooks/queries'
import { LibraryRootItem } from '@/lib/parseSpotifyItems'
import { useUser } from '@clerk/nextjs'
import {
	FileMusicIcon,
	MinusCircleIcon,
	PinIcon,
	PlusIcon,
	ShareIcon,
} from 'lucide-react'
import { ReactNode, useState } from 'react'
import { toast } from 'sonner'

export default function PlaylistNodeContextMenu({
	children,
	item,
}: {
	children: ReactNode
	item: LibraryRootItem
}) {
	const createPlaylist = playlistsMutation.useCreatePlaylist()
	const deletePlaylist = playlistsMutation.useDeletePlaylist()
	const { data: pinnedPlaylists } = playlistsQuery.usePinnedPlaylists()
	const { mutate: togglePin } = usePinUnpinPlaylist(item?.id)
	const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
	const { isSignedIn, isLoaded } = useUser()

	if (!item || !isLoaded || !isSignedIn) return children

	const isPinned =
		pinnedPlaylists?.some((p) => p.playlistId === item?.id) ?? false

	const menuItems = [
		...(!item.isLiked
			? [
					{
						label: 'Delete',
						icon: <MinusCircleIcon />,
						onClick: () => setDeleteDialogOpen(true),
					},
					{
						type: 'separator',
					},
			  ]
			: []),
		{
			label: 'Create playlist',
			icon: <FileMusicIcon />,
			onClick: createPlaylist,
		},
		{
			label: 'Create folder',
			icon: <PlusIcon />,
			onClick: () => console.log('TODO: FOLDER'),
		},
		{
			type: 'separator',
		},
		{
			label: isPinned ? 'Unpin playlist' : 'Pin Playlist',
			icon: <PinIcon />,
			onClick: () => togglePin(isPinned ? 'unpin' : 'pin'),
		},
		{
			label: 'Share',
			icon: <ShareIcon />,
			onClick: async () => {
				await window.navigator.clipboard.writeText(
					`${window.location.origin}/playlists/${item.id}`
				)
				toast.success('Link copied to clipboard', {
					id: item.id,
				})
			},
		},
	]

	return (
		<Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
			<ContextMenu>
				<ContextMenuTrigger>{children}</ContextMenuTrigger>
				<ContextMenuContent className='w-52 bg-subtle'>
					{menuItems.map((item, index) => {
						if (item.type === 'separator')
							return <ContextMenuSeparator key={index} />
						return (
							<ContextMenuItem
								key={index}
								onClick={item.onClick}
								className='flex gap-4 cursor-pointer hover:bg-subtle-secondary!'>
								{item.icon}
								{item.label}
							</ContextMenuItem>
						)
					})}
				</ContextMenuContent>
			</ContextMenu>
			<DialogContent className='bg-elevated'>
				<DialogHeader>
					<DialogTitle className='text-2xl '>
						Delete from Your Library?
					</DialogTitle>
					<DialogDescription className=''>
						This will delete <span className='font-bold'>{item.title}</span>{' '}
						from <span className='font-bold'>Your Library</span>
					</DialogDescription>
				</DialogHeader>
				<DialogFooter className='flex items-center gap-4'>
					<DialogClose asChild>
						<Button variant='ghost' className='hover:scale-105 font-bold'>
							Cancel
						</Button>
					</DialogClose>
					<DialogClose asChild>
						<Button
							onClick={() => deletePlaylist(item.id)}
							className='rounded-full p-6 px-8 hover:scale-105 font-bold'
							variant='destructive'>
							Delete
						</Button>
					</DialogClose>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	)
}
