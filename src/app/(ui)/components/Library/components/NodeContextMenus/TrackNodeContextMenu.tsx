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
import { playlistsMutation, tracksMutation } from '@/hooks/mutations'
import { useInsertDeleteTrackInPlaylist } from '@/hooks/mutations/playlists'
import { playlistsQuery } from '@/hooks/queries'
import { ITrack } from '@/interfaces/track'
import { LibraryTrackItem } from '@/lib/parseSpotifyItems'
import { cn } from '@/lib/utils'

import {
	CircleDotIcon,
	FileMusicIcon,
	MinusIcon,
	PlusIcon,
	ShareIcon,
	ThumbsDownIcon,
	ThumbsUpIcon,
} from 'lucide-react'
import { useParams, usePathname, useRouter } from 'next/navigation'
import { ReactNode, useState } from 'react'
import { toast } from 'sonner'

interface ITrackNodeContextMenuItem {
	label?: string
	icon?: React.ReactNode
	type?: string
	submenu?: ITrackNodeContextMenuItem[]
	onClick?: () => void
	disabled?: boolean
}
export default function TrackNodeContextMenu({
	children,
	item,
}: {
	children: ReactNode
	item: ITrack & LibraryTrackItem
}) {
	const pathname = usePathname()
	const params = useParams()
	const router = useRouter()
	const createPlaylist = playlistsMutation.useCreatePlaylist()
	const deletePlaylist = playlistsMutation.useDeletePlaylist()
	const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)

	const toggleLike = tracksMutation.useLikeUnlikeToggle({
		id: item.id,
		label: item.name,
	})

	const { data: myPlaylists } = playlistsQuery.useMyPlaylists()
	const insertDeleteTrackInPlaylist = useInsertDeleteTrackInPlaylist()

	const menuItems: ITrackNodeContextMenuItem[] = [
		{
			label: Boolean(item.likedAt) ? 'Unlike' : 'Like',
			icon: Boolean(item.likedAt) ? <ThumbsDownIcon /> : <ThumbsUpIcon />,
			onClick: () =>
				toggleLike.mutate(Boolean(item.likedAt) ? 'unlike' : 'like'),
		},
		pathname.includes('playlists') && {
			label: 'From this playlist',
			icon: <MinusIcon />,
			onClick: () =>
				insertDeleteTrackInPlaylist.mutate({
					playlistId: params.id as string,
					track: item,
					action: 'delete',
				}),
		},
		{
			type: 'separator',
		},
		{
			label: 'Create playlist',
			icon: <FileMusicIcon />,
			onClick: createPlaylist,
		},

		myPlaylists && {
			label: 'To Playlist',
			icon: <PlusIcon />,
			onClick: () => {},
			submenu: myPlaylists
				.filter((p) => p.source !== 'external')
				.map((p) => ({
					label: p.title,
					icon: p.image,
					onClick: () =>
						insertDeleteTrackInPlaylist.mutate({
							playlistId: p.id,
							track: item,
							action: 'insert',
						}),
					disabled: p.id === params.id,
				})),
		},
		{
			label: 'Go to album',
			icon: <CircleDotIcon />,
			onClick: () => router.push(`/albums/${item.album.id}`),
		},
		{
			label: 'Share',
			icon: <ShareIcon />,
			onClick: () => {
				window.navigator.clipboard.writeText(
					`http://localhost:3000/tracks/${item.id}`
				)
				toast.success('Link copied')
			},
		},
	].filter((item) => !!item)

	return (
		<Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
			<ContextMenu>
				<ContextMenuTrigger>{children}</ContextMenuTrigger>
				<ContextMenuContent className='w-52 bg-subtle'>
					{menuItems.map((item, index) => {
						if (item?.type === 'separator')
							return <ContextMenuSeparator key={index} />
						return !item?.submenu ? (
							<ContextMenuItem
								key={index}
								onClick={item?.onClick}
								className='flex gap-4'>
								{item?.icon}
								{item?.label}
							</ContextMenuItem>
						) : (
							<ContextMenuSub key={index}>
								<ContextMenuSubTrigger className='flex gap-4'>
									{item?.icon}
									{item?.label}
								</ContextMenuSubTrigger>
								<ContextMenuSubContent className={cn('w-52 bg-subtle')}>
									{item?.submenu?.map((c, index) => (
										<ContextMenuItem
											key={index}
											onClick={c.onClick}
											className='flex'
											disabled={c.disabled}>
											{typeof c.icon === 'string' ? (
												<img
													src={c.icon}
													alt={`${c.label} playlist image`}
													className='w-5 h-5 rounded'
												/>
											) : (
												c.icon
											)}
											{c.label}
										</ContextMenuItem>
									))}
								</ContextMenuSubContent>
							</ContextMenuSub>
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
