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
import { playlistsMutation, tracksMutation } from '@/hooks/mutations'
import { LibraryItemBase } from '@/lib/parseSpotifyItems'
import { cn } from '@/lib/utils'
import {
	FileMusicIcon,
	ShareIcon,
	ThumbsDownIcon,
	ThumbsUpIcon,
} from 'lucide-react'
import { ReactNode, useMemo, useState } from 'react'

export default function TrackNodeContextMenu({
	children,
	item,
	isLiked = true,
}: {
	children: ReactNode
	item: LibraryItemBase
	isLiked: boolean
}) {
	const createPlaylist = playlistsMutation.useCreatePlaylist()
	const deletePlaylist = playlistsMutation.useDeletePlaylist()
	const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)

	const toggleLike = tracksMutation.useLikeUnlikeToggle(
		{
			id: item.id,
			label: item.title,
		},
		isLiked
	)

	const menuItems = useMemo(
		() => [
			{
				label: isLiked ? 'Unlike' : 'Like',
				icon: isLiked ? <ThumbsDownIcon /> : <ThumbsUpIcon />,
				onClick: () => toggleLike(),
			},
			{
				type: 'separator',
			},
			{
				label: 'Create playlist',
				icon: <FileMusicIcon />,
				onClick: createPlaylist,
			},
			{
				label: 'Share',
				icon: <ShareIcon />,
				onClick: () =>
					window.navigator.clipboard.writeText(
						`http://localhost:3000/tracks/${item.id}`
					),
			},
		],
		[]
	)

	return (
		<Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
			<ContextMenu>
				<ContextMenuTrigger>{children}</ContextMenuTrigger>
				<ContextMenuContent className={cn('w-52 bg-subtle')}>
					{menuItems.map((item, index) => {
						if (item.type === 'separator')
							return <ContextMenuSeparator key={index} />
						return (
							<ContextMenuItem
								key={index}
								onClick={item.onClick}
								className='flex gap-4 cursor-pointer'>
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
