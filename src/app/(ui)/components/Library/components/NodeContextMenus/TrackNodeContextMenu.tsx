'use client'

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
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuSub,
	DropdownMenuSubContent,
	DropdownMenuSubTrigger,
	DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { playlistsMutation, tracksMutation } from '@/hooks/mutations'
import { useInsertDeleteTrackInPlaylist } from '@/hooks/mutations/playlists'
import { playlistsQuery } from '@/hooks/queries'
import { ITrack } from '@/interfaces/track'
import { LibraryItemBase } from '@/lib/parseSpotifyItems'
import { spotifyClientFetch } from '@/lib/spotify.client'
import { cn } from '@/lib/utils'
import { useMusicPlayer } from '@/store/musicPlayer.store'

import {
	CircleDotIcon,
	ExternalLinkIcon,
	FileMusicIcon,
	ListPlusIcon,
	MinusIcon,
	PlusIcon,
	RadioIcon,
	ShareIcon,
	ThumbsDownIcon,
	ThumbsUpIcon,
	Trash2Icon,
} from 'lucide-react'
import { useParams, usePathname, useRouter } from 'next/navigation'
import { ReactNode } from 'react'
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
	dropdown,
	queueIndex,
}: {
	children: ReactNode
	item: ITrack & (LibraryItemBase & { type: 'track' })
	dropdown?: boolean
	queueIndex?: number
}) {
	const pathname = usePathname()
	const params = useParams()
	const router = useRouter()
	const createPlaylist = playlistsMutation.useCreatePlaylist()
	const { addToQueue, removeFromQueue, queue } = useMusicPlayer()

	const toggleLike = tracksMutation.useLikeUnlikeToggle(item.id)

	const { data: myPlaylists } = playlistsQuery.useMyPlaylists()
	const insertDeleteTrackInPlaylist = useInsertDeleteTrackInPlaylist()


	if (!item) return children

	const menuItems: ITrackNodeContextMenuItem[] = [

		{
			label: Boolean(item.likedAt) ? 'Unlike' : 'Like',
			icon: Boolean(item.likedAt) ? <ThumbsDownIcon /> : <ThumbsUpIcon />,
			onClick: () =>
				toggleLike.mutate({
					action: Boolean(item.likedAt) ? 'unlike' : 'like',
					cb: () => { },
				}),
		},
		pathname.includes('playlists') && {
			label: 'Remove from this playlist',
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
			onClick: () => createPlaylist.mutate(),
		},

		myPlaylists && {
			label: 'Add to playlist',
			icon: <PlusIcon />,
			onClick: () => { },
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

		item.album && {
			label: 'Go to album',
			icon: <CircleDotIcon />,
			onClick: () => router.push(`/albums/${item.album.id}`),
		},
		{
			label: 'Go to song radio',
			icon: <RadioIcon />,
			onClick: async () => {
				const [source, type, id] = (await spotifyClientFetch(`/seed-to-playlist?uri=${item.type}:${item.id}`, true) as { mediaItems: { uri: string }[] }).mediaItems?.[0].uri.split(":")
				router.push(`/${type}/${id}`)
			}
		}, {
			type: 'separator',
		},
		, queueIndex !== undefined && {
			label: 'Remove from queue',
			icon: <Trash2Icon />,
			onClick: () => {
				removeFromQueue(queueIndex)
				toast.success('Removed from queue')
			},
		},
		{
			label: 'Add to queue',
			icon: <ListPlusIcon />,
			onClick: () => {
				addToQueue(item as any)
				toast.success('Added to queue')
			},
		},
		{
			type: 'separator',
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
		{
			label: 'Open on Spotify',
			icon: <ExternalLinkIcon />,
			onClick: () => {
				window.open(
					`https://open.spotify.com/track/${item.id}`,
					'_blank'
				)
			},
		},
	].filter((item) => !!item)

	if (dropdown) {
		return (
			<DropdownMenu>
				<DropdownMenuTrigger title={`More options for ${item.name ?? item.title ?? 'song'}`}>
					{children}
				</DropdownMenuTrigger>
				<DropdownMenuContent className='min-w-52 w-fit bg-subtle whitespace-nowrap' align='end'>
					{menuItems.map((item, index) => {
						if (item?.type === 'separator')
							return <DropdownMenuSeparator key={index} />
						return !item?.submenu ? (
							<DropdownMenuItem
								key={index}
								onClick={item?.onClick}
								className='flex gap-4'>
								{item?.icon}
								{item?.label}
							</DropdownMenuItem>
						) : (
							<DropdownMenuSub key={index}>
								<DropdownMenuSubTrigger className='flex gap-4'>
									{item?.icon}
									{item?.label}
								</DropdownMenuSubTrigger>
								<DropdownMenuSubContent className={cn('min-w-52 w-fit bg-subtle whitespace-nowrap')}>
									{item?.submenu?.map((c, index) => (
										<DropdownMenuItem
											key={index}
											onClick={c.onClick}
											className='flex'
											disabled={c.disabled}>
											{typeof c.icon === 'string' ? (
												<img
													src={c.icon}
													alt={`${c.label} playlist image`}
													className='w-5 h-5 rounded-md'
												/>
											) : (
												c.icon
											)}
											{c.label}
										</DropdownMenuItem>
									))}
								</DropdownMenuSubContent>
							</DropdownMenuSub>
						)
					})}
				</DropdownMenuContent>
			</DropdownMenu>
		)
	}
	return (
		<ContextMenu>
			<ContextMenuTrigger>{children}</ContextMenuTrigger>
			<ContextMenuContent className='min-w-52 w-fit bg-subtle whitespace-nowrap'>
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
							<ContextMenuSubContent className={cn('min-w-52 w-fit bg-subtle whitespace-nowrap')}>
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
												className='w-5 h-5 rounded-md'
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
	)
}
