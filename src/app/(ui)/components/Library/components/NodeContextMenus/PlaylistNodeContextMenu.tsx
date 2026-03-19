'use client'

import { Button } from '@/components/ui/button'
import {
	ContextMenu,
	ContextMenuContent,
	ContextMenuItem,
	ContextMenuSeparator,
	ContextMenuSub,
	ContextMenuSubContent,
	ContextMenuSubTrigger,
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
import { moveToFolder } from '@/lib/dal/playlist.action'
import { LibraryFolderItem, LibraryRootItem } from '@/lib/parseSpotifyItems'
import { buildFolderTree, cn, FolderTree } from '@/lib/utils'
import { useUser } from '@clerk/nextjs'
import { useQueryClient } from '@tanstack/react-query'
import {
	FileMusicIcon,
	FolderIcon,
	FolderInputIcon,
	Link2Icon,
	MinusCircleIcon,
	MoveIcon,
	PinIcon,
	PlusCircleIcon,
	PlusIcon,
	ShareIcon,
	XIcon,
} from 'lucide-react'
import { ReactNode, useMemo, useRef, useState } from 'react'
import { toast } from 'sonner'
import { CreateFolderPopup } from '../CreateFolderPopup'

export default function PlaylistNodeContextMenu({
	children,
	item,
	dropdown,
	availableFolders = [],
}: {
	children: ReactNode
	item: LibraryRootItem & { type: 'playlist' }
	dropdown?: boolean
	availableFolders?: LibraryFolderItem[]
}) {
	const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
	const createFolderTriggerRef = useRef<HTMLButtonElement>(null)
	const queryClient = useQueryClient()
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

	const handleMoveToFolder = async (targetFolderId: string | null) => {
		await moveToFolder(item.id, 'playlist', targetFolderId)
		queryClient.invalidateQueries({ queryKey: ['spotify', 'library'] })
		queryClient.invalidateQueries({ queryKey: ['spotify', 'folders'] })
	}

	const folderTree = useMemo(() => buildFolderTree(availableFolders), [availableFolders])

	const renderFolderSubmenu = (folder: FolderTree): any => {
		if (folder.children.length > 0) {
			return {
				label: folder.title,
				icon: <FolderIcon />,
				type: 'submenu',
				onClick: () => handleMoveToFolder(folder.id),
				submenuItems: folder.children.map(renderFolderSubmenu),
			}
		}
		return {
			label: folder.title,
			icon: <FolderIcon />,
			onClick: () => handleMoveToFolder(folder.id),
		}
	}


	const isPinned =
		pinnedPlaylists?.some((p) => p.playlistId === item?.id) ?? false

	const menuItems = [

		{
			label: 'Create playlist',
			icon: <FileMusicIcon />,
			onClick: () => createPlaylist.mutate(),
		},
		{
			label: 'Create folder',
			icon: <PlusIcon />,
			onClick: () => createFolderTriggerRef.current?.click(),
		},
		(isFollowing || item.isLiked) && {
			label: isPinned ? 'Unpin' : 'Pin',
			icon: <PinIcon className={cn(isPinned && 'stroke-spotify')} />,
			onClick: () => togglePin(isPinned ? 'unpin' : 'pin'),
		},
		!item.isLiked && availableFolders.length > 0 && {
			label: 'Move to folder',
			icon: <MoveIcon />,
			type: 'submenu',
			submenuItems: [
				{
					label: 'Root (No folder)',
					icon: <FolderInputIcon />,
					onClick: () => handleMoveToFolder(null),
				},
				...folderTree.map(renderFolderSubmenu),
			],
		},
		{
			type: 'separator',
		},
		!item.isLiked && {
			label: isFollowing ? 'Remove from your library' : 'Save to your library',
			icon: isFollowing ? (
				<XIcon className='stroke-spotify' />
			) : (
				<PlusCircleIcon />
			),
			onClick: () => followUnfollowPlaylistToggle.mutate(),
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
		item.source === 'external' && {
			label: 'Open on Spotify',
			icon: <Link2Icon />,
			onClick: () => {
				window.open(
					`https://open.spotify.com/playlist/${item.id}`,
					'_blank'
				)
			},
		},
		...(!item.isLiked && item.userId
			? [
				{
					type: 'separator',
				},
				{
					label: 'Delete',
					icon: <MinusCircleIcon />,
					onClick: () => setDeleteDialogOpen(true),
				},
			]
			: []),
	]

	const renderMenuItem = (menuItem: any, index: number): React.ReactNode => {
		if (!menuItem) return null
		if (menuItem.type === 'separator')
			return <ContextMenuSeparator key={index} />
		if (menuItem.type === 'submenu')
			return (
				<ContextMenuSub key={index}>
					<ContextMenuSubTrigger
						className='flex gap-2 cursor-pointer hover:bg-subtle-secondary'
						onClick={menuItem.onClick}>
						{menuItem.icon}
						<span>{menuItem.label}</span>
					</ContextMenuSubTrigger>
					<ContextMenuSubContent className='bg-subtle'>
						{menuItem.submenuItems?.map((subItem: any, subIndex: number) =>
							renderMenuItem(subItem, subIndex)
						)}
					</ContextMenuSubContent>
				</ContextMenuSub>
			)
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
			<Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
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
		<>
			<Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
				<ContextMenu>
					<ContextMenuTrigger>{children}</ContextMenuTrigger>
					<ContextMenuContent className='min-w-52 w-fit bg-subtle whitespace-nowrap'>
						{menuItems.map((menuItem, index) => renderMenuItem(menuItem, index))}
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

			<CreateFolderPopup
				trigger={<button ref={createFolderTriggerRef} className='hidden' />}
			/>
		</>
	)
}
