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
import { artistsMutation } from '@/hooks/mutations'
import { useFollowedArtists } from '@/hooks/queries/artists'
import { IArtist } from '@/interfaces/artist'
import {
	CircleMinus,
	Link2Icon,
	PlusCircleIcon,
	ShareIcon,
} from 'lucide-react'
import { ReactNode, useMemo } from 'react'
import { toast } from 'sonner'

export default function ArtistNodeContextMenu({
	children,
	item,
	dropdown,
}: {
	children: ReactNode
	item: IArtist
	dropdown?: boolean
}) {
	const { data: followedArtists } = useFollowedArtists()
	const followedArtistsSet = useMemo(
		() => new Set(followedArtists?.map((a) => a.artistId)),
		[followedArtists]
	)
	const isFollowing = item?.id ? followedArtistsSet.has(item.id) : false
	const followUnfollowToggle = artistsMutation.useFollowUnfollowToggle(item.id)

	if (!item) return children

	const menuItems = [
		{
			label: isFollowing ? 'Unfollow' : 'Follow',
			icon: isFollowing ? (
				<CircleMinus className='stroke-spotify' />
			) : (
				<PlusCircleIcon />
			),
			onClick: () => followUnfollowToggle.mutate(isFollowing ? 'unfollow' : 'follow'),
		},
		{
			type: 'separator',
		},
		{
			label: 'Share',
			icon: <ShareIcon />,
			onClick: async () => {
				await window.navigator.clipboard.writeText(
					`${window.location.origin}/artists/${item.id}`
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
					`https://open.spotify.com/artist/${item.id}`,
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
