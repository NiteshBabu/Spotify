'use client'

import AlbumNodeContextMenu from '@/app/(ui)/components/Library/components/NodeContextMenus/AlbumNodeContextMenu'
import ArtistNodeContextMenu from '@/app/(ui)/components/Library/components/NodeContextMenus/ArtistNodeContextMenu'
import PlaylistNodeContextMenu from '@/app/(ui)/components/Library/components/NodeContextMenus/PlaylistNodeContextMenu'
import TrackNodeContextMenu from '@/app/(ui)/components/Library/components/NodeContextMenus/TrackNodeContextMenu'
import { LibraryItemBase, LibraryRootItem } from '@/lib/parseSpotifyItems'
import { cn, getAllTracks } from '@/lib/utils'
import { useMusicPlayer } from '@/store/musicPlayer.store'
import { useSearchHistory } from '@/store/searchHistory.store'
import { MusicIcon } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { SpotifyButton } from './ui/SpotifyButtons'

export type BrowseCardProps = {
	item: LibraryItemBase | null
	isFetching?: boolean
	updateSearchHistory?: boolean
}

export default function BrowseCard({
	item,
	isFetching,
	updateSearchHistory,
}: BrowseCardProps) {
	const { setMusic } = useMusicPlayer()
	const { push: pushSearchHistory } = useSearchHistory()
	const router = useRouter()

	if (isFetching || !item) return <Skeleton />

	const handlePlay = async () => {
		if (item.type === 'track') {
			// For tracks, just play the single track
			await setMusic(item)
		} else {
			// For playlists, albums, and artists, fetch all tracks and queue them
			const tracks = await getAllTracks(item)
			if (tracks.length > 0) {
				await setMusic(tracks[0], tracks, 0)
			}
		}
	}

	const children = (
		<div
			className={`p-1.5 md:p-3 rounded-sm  hover:bg-elevated cursor-pointer transition group/browseCard`}
			onClick={(e) => {
				if (!item.href || (e.target as HTMLElement).closest('a, button')) return
				updateSearchHistory && pushSearchHistory(item)
				router.push(item.href)
			}}>
			<div className='relative w-full aspect-square overflow-hidden rounded-sm '>
				{item.image ? (
					<img
						src={item.image}
						alt={item.title}
						className={cn(
							'object-cover h-full w-full',
							item.type === 'artist' && 'rounded-full'
						)}
						referrerPolicy='no-referrer'
					/>
				) : (
					<div className='bg-accent h-full grid place-content-center rounded-sm '>
						<MusicIcon size={30} />
					</div>
				)}
				<SpotifyButton
					buttonType='play'
					onClick={handlePlay}
					title={`Play ${item.title}`}
					className='opacity-0 group-hover/browseCard:opacity-100 transition translate-y-5 group-hover:translate-y-0 duration-300 absolute right-2 bottom-2'
				/>
			</div>

			<div className='mt-2'>
				<Link
					href={item.href ?? '#'}
					className={cn(
						'text-sm md:text-md text-white line-clamp-1 md:line-clamp-2',
						item.type === 'track' && 'line-clamp-1'
					)}>
					{item.title}
				</Link>
				<div
					className={cn(
						'text-sm md:text-md line-clamp-2',
						item.type === 'track' && 'line-clamp-1'
					)}>
					{item.subtitles &&
						item.subtitles.map((s, index) =>
							s.href ? (
								<Link
									key={s.href}
									className="text-xs md:text-sm line-clamp-1 hover:underline inline after:content-[','] last:after:content-['']"
									href={s.href ?? '#'}>
									{s.text}
								</Link>
							) : (
								<span className='opacity-60 text-xs md:text-sm line-clamp-1' key={`${item.id}-subtitle-${index}`}>
									{s.text}
								</span>
							)
						)}
				</div>
			</div>
		</div>
	)

	if (item.type === 'playlist')
		return (
			<PlaylistNodeContextMenu
				item={item as LibraryRootItem & { type: 'playlist' }}>
				{children}
			</PlaylistNodeContextMenu>
		)
	if (item.type === 'track')
		return (
			<TrackNodeContextMenu item={item as LibraryRootItem & { type: 'track' }}>
				{children}
			</TrackNodeContextMenu>
		)
	if (item.type === 'album')
		return (
			<AlbumNodeContextMenu item={item as any}>
				{children}
			</AlbumNodeContextMenu>
		)
	if (item.type === 'artist')
		return (
			<ArtistNodeContextMenu item={item as any}>
				{children}
			</ArtistNodeContextMenu>
		)

	return children
}

const Skeleton = () => {
	return (
		<div className='animate-pulse w-[130px] md:w-[200px] rounded-sm p-2 md:p-3'>
			<div className='aspect-square bg-spotify/10 mb-2 rounded-sm'></div>
			<div className='h-2 md:h-4 bg-spotify/10 mb-1 rounded-sm  w-3/4'></div>
			<div className='h-2 md:h-4 bg-spotify/10 mb-1 rounded-sm  w-2/4'></div>
		</div>
	)
}
