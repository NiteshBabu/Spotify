'use client'

import TrackNodeContextMenu from '@/app/(ui)/components/Library/components/NodeContextMenus/TrackNodeContextMenu'
import { tracksQuery } from '@/hooks/queries'
import { IArtist } from '@/interfaces/artist'
import { ITrack } from '@/interfaces/track'
import { LibraryItemBase } from '@/lib/parseSpotifyItems'
import { formatDurationHuman } from '@/lib/utils'
import { useMusicPlayer } from '@/store/musicPlayer.store'
import { ClockIcon, EllipsisIcon, Play } from 'lucide-react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useMemo } from 'react'
import { LikeUnlikeButton } from './LikeUnlikeButton'
import { PlayingAnimation } from './PlayingAnimation'

const DEFAULT_GRID =
	'grid grid-cols-[30px_minmax(0,1fr)_30px] md:grid-cols-[30px_minmax(0,4fr)_minmax(0,2fr)_48px_30px_30px] gap-2 md:gap-4'

function TracklistTable({
	tracks: _tracks,
	isFetching,
	showLikes = true,
}: {
	tracks: (ITrack & LibraryItemBase & { type: 'track' })[] | undefined
	isFetching?: boolean
	showLikes?: boolean
}) {
	const pathname = usePathname()
	const { data: liked } = tracksQuery.useLikedSongs()
	const { setMusic } = useMusicPlayer()
	const GRID = !pathname.includes('albums')
		? DEFAULT_GRID
		: 'grid grid-cols-[30px_minmax(0,4fr)_48px_30px_30px] gap-4'
	const likedMap = useMemo(
		() => new Map(liked?.map((l) => [l.trackId, l.likedAt])),
		[liked]
	)

	const tracks = useMemo(
		() =>
			_tracks?.map((t) => ({
				...t,
				likedAt: likedMap.get(t.id),
			})),
		[likedMap, _tracks]
	)

	const handlePlayTrack = (track: ITrack & LibraryItemBase & { type: 'track' }, index: number) => {
		if (tracks) {
			setMusic(track, tracks as any[], index)
		} else {
			setMusic(track)
		}
	}

	if (!isFetching && !_tracks) return null
	const rows: ((ITrack & (LibraryItemBase & { type: 'track' })) | undefined)[] =
		isFetching ? Array.from({ length: 5 }) : tracks ?? []

	return (
		<div role='table' className='w-full'>
			<div
				role='row'
				className={`${GRID} border-b border-subtle text-sm opacity-80 py-2`}>
				<div role='columnheader' className='text-center'>
					#
				</div>
				<div role='columnheader'>Title</div>
				{!pathname.includes('albums') && <div role='columnheader' className='hidden md:block'>Album</div>}
				<div role='columnheader' className='hidden md:block'></div>
				<div role='columnheader' className='text-center'>
					<ClockIcon size={15} className='mx-auto' />
				</div>
				<div role='columnheader' className='hidden md:block'></div>
			</div>

			<div role='rowgroup'>
				{rows.map((row, idx) =>
					isFetching || !row ? (
						<SkeletonRow key={idx} />
					) : (
						<TrackNodeContextMenu item={row} key={row.id}>
							<TrackRow
								key={row.id}
								track={row}
								idx={idx}
								showLikes={showLikes}
								onPlay={() => handlePlayTrack(row, idx)}
							/>
						</TrackNodeContextMenu>
					)
				)}
			</div>
		</div>
	)
}

export default TracklistTable

const TrackRow = ({
	track: t,
	idx,
	showLikes,
	onPlay,
}: {
	track: ITrack & (LibraryItemBase & { type: 'track' })
	idx: number
	showLikes: boolean
	onPlay: () => void
}) => {
	const router = useRouter()
	const pathname = usePathname()
	const { music, isPlaying } = useMusicPlayer()
	const GRID = !pathname.includes('albums')
		? DEFAULT_GRID
		: 'grid grid-cols-[30px_minmax(0,4fr)_48px_30px_30px] gap-4'

	const isCurrentTrack = music?.id === t.id && isPlaying

	return (
		<div
			role='row'
			className={`${GRID} group py-2 hover:bg-subtle transition items-center rounded-md`}
			onDoubleClick={onPlay}>
			<div role='cell' className='text-white/60 text-center relative'>
				{isCurrentTrack ? (
					<PlayingAnimation className='mx-auto' />
				) : (
					<>
						<span className='group-hover:opacity-0'>{idx + 1}</span>
						<button
							className='absolute inset-0 mx-auto opacity-0 group-hover:opacity-100 w-[15px] cursor-pointer'
							title={`Play ${t.name}`}
							onClick={onPlay}>
							<Play className=' fill-white stroke-0 w-[15px]' />
						</button>
					</>
				)}
			</div>

			<div role='cell' className='flex gap-3 items-center min-w-0'>
				{!pathname.includes('albums') && (
					<img
						src={t.album?.images?.[0]?.url || 'https://placehold.co/60x40.png?text=Song'}
						alt={t.name}
						loading='lazy'
						className=' w-10 h-10 md:w-15 md:h-10 rounded-md object-cover'
						referrerPolicy='no-referrer'
					/>
				)}

				<div className='min-w-0'>
					<p
						className='font-medium cursor-pointer hover:underline truncate text-sm md:text-base'
						onClick={() => router.push(`/tracks/${t.id}`)}>
						{t.name}
					</p>
					<div className='flex flex-wrap gap-1 text-xs md:text-sm opacity-80 group-hover:opacity-100'>
						{t.artists.map((artist: IArtist, i: number) => (
							<Link
								key={artist.id}
								href={`/artists/${artist.id}`}
								className='hover:underline'>
								{artist.name}
								{i < t.artists.length - 1 && ','}
							</Link>
						))}
					</div>
				</div>
			</div>
			{!pathname.includes('albums') && (
				<div
					role='cell'
					className='hidden md:block text-sm opacity-80 group-hover:opacity-100 line-clamp-2'>
					<Link
						key={t.id}
						href={`/albums/${t.album.id}`}
						className='hover:underline'>
						{t.album.name}
					</Link>
				</div>
			)}

			{showLikes && (
				<div role='cell' className='hidden md:grid place-content-center'>
					<LikeUnlikeButton track={t} isLiked={Boolean(t.likedAt)} />
				</div>
			)}

			<div role='cell' className='text-xs md:text-sm font-semibold text-white/60 text-right md:text-left'>
				{formatDurationHuman(t.duration_ms, 'short')}
			</div>
			<div
				role='cell'
				className='hidden md:inline text-sm font-semibold text-white/60 opacity-0 group-hover:opacity-100'>
				<TrackNodeContextMenu item={t} dropdown>
					<EllipsisIcon className='cursor-pointer' />
				</TrackNodeContextMenu>
			</div>
		</div>
	)
}

const SkeletonRow = () => {
	const pathname = usePathname()
	const GRID = !pathname.includes('albums')
		? DEFAULT_GRID
		: 'grid grid-cols-[30px_minmax(0,1fr)_30px] md:grid-cols-[30px_minmax(0,4fr)_48px_30px_30px] gap-2 md:gap-4'

	return (
		<div className={`${GRID} py-2`}>
			<span className='h-10 rounded-sm bg-spotify/10 animate-pulse' />
			<span className='h-10 rounded-sm bg-spotify/10 animate-pulse' />
			<span className='h-10 rounded-sm bg-spotify/10 animate-pulse' />
			<span className='hidden md:block h-10 rounded-sm bg-spotify/10 animate-pulse' />
			<span className='hidden md:block h-10 rounded-sm bg-spotify/10 animate-pulse' />
			<span className='hidden md:block h-10 rounded-sm bg-spotify/10 animate-pulse' />
		</div>
	)
}
