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
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { playlistsMutation } from '@/hooks/mutations'
import { usePinUnpinPlaylist } from '@/hooks/mutations/playlists'
import { playlistsQuery } from '@/hooks/queries'
import { LibraryRootItem } from '@/lib/parseSpotifyItems'
import { cn } from '@/lib/utils'
import { useUser } from '@clerk/nextjs'
import {
	FileMusicIcon,
	MinusCircleIcon,
	PinIcon,
	PlusCircleIcon,
	PlusIcon,
	ShareIcon,
	XIcon,
} from 'lucide-react'
import { ReactNode, useState } from 'react'
import { toast } from 'sonner'

export default function PlaylistNodeContextMenu({
	children,
	item,
	dropdown,
}: {
	children: ReactNode
	item: LibraryRootItem & { type: 'playlist' }
	dropdown?: boolean
}) {
	const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
	const createPlaylist = playlistsMutation.useCreatePlaylist()
	const deletePlaylist = playlistsMutation.useDeletePlaylist()
	const { data: pinnedPlaylists } = playlistsQuery.usePinnedPlaylists()
	const { data: playlists } = playlistsQuery.useMyPlaylists()
	const isFollowing = playlists?.some((p) => p.id === item.id)
	const { mutate: togglePin } = usePinUnpinPlaylist(item?.id)

	const { isSignedIn, isLoaded } = useUser()

	const followUnfollowPlaylistToggle =
		playlistsMutation.useFollowUnfollowPlaylist(item, Boolean(isFollowing))
	if (!item) return children

	if (!item || !isLoaded || !isSignedIn) return children

	const isPinned =
		pinnedPlaylists?.some((p) => p.playlistId === item?.id) ?? false

	const menuItems = [
		...(!item.isLiked && item.userId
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
		(isFollowing || item.isLiked) && {
			label: isPinned ? 'Unpin playlist' : 'Pin Playlist',
			icon: <PinIcon className={cn(isPinned && 'stroke-spotify')} />,
			onClick: () => togglePin(isPinned ? 'unpin' : 'pin'),
		},
		{
			type: 'separator',
		},
		!item.isLiked && {
			label: isFollowing ? 'Unfollow playlist' : 'Follow playlist',
			icon: isFollowing ? (
				<XIcon className='stroke-spotify' />
			) : (
				<PlusCircleIcon />
			),
			onClick: followUnfollowPlaylistToggle,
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
	if (dropdown)
		return (
			<Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
				<DropdownMenu>
					<DropdownMenuTrigger>{children}</DropdownMenuTrigger>
					<DropdownMenuContent className='w-52 bg-subtle'>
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
	return (
		<Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
			<ContextMenu>
				<ContextMenuTrigger>{children}</ContextMenuTrigger>
				<ContextMenuContent className='w-52 bg-subtle'>
					{menuItems.map((menuItem, index) => {
						if (!menuItem) return
						if (menuItem.type === 'separator')
							return <ContextMenuSeparator key={index} />
						return (
							<ContextMenuItem
								key={index}
								onClick={menuItem.onClick}
								className='flex gap-2 cursor-pointer hover:bg-subtle-secondary!'>
								{menuItem.icon}
								{menuItem.label}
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
