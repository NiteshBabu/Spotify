'use client'

import { LikeUnlikeButton } from '@/components/LikeUnlikeButton'
import { tracksQuery } from '@/hooks/queries'
import { IArtist } from '@/interfaces/artist'
import { ITrack } from '@/interfaces/track'
import { LibraryTrackItem } from '@/lib/parseSpotifyItems'
import { formatDurationHuman, spotifyPlays } from '@/lib/utils'
import { useMusicPlayer } from '@/store/musicPlayer.store'
import { ClockIcon, Play } from 'lucide-react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useMemo } from 'react'

function TracklistTable({
	tracks: _tracks,
	isFetching,
	showLikes = true,
}: {
	tracks: (ITrack & LibraryTrackItem)[] | undefined
	isFetching?: boolean
	showLikes?: boolean
}) {
	if (!isFetching && !_tracks) return null
	const { data: liked } = tracksQuery.useLikedSongs()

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

	const rows: (ITrack & LibraryTrackItem)[] | null = isFetching
		? Array.from({ length: 5 })
		: tracks ?? []

	return (
		<table className='w-full text-left'>
			<thead className='border-b border-b-gray-600'>
				<tr className='opacity-80 text-sm'>
					<th className='py-2 text-center font-light'>#</th>
					<th className='py-2 w-3/4 font-light'>Title</th>
					<th className='py-2 w-[30ch] font-light'>Plays</th>
					<th className='py-2 w-full text-center font-light'></th>
					<th className='py-2 text-center font-light'>
						<ClockIcon size={15} className='mx-auto' />
					</th>
				</tr>
			</thead>
			<tbody>
				{rows.map((row, idx) =>
					isFetching ? (
						<SkeletonRow key={idx} />
					) : (
						<TrackRow key={idx} track={row} idx={idx} showLikes={showLikes} />
					)
				)}
			</tbody>
		</table>
	)
}

export default TracklistTable

const TrackRow = ({
	track: t,
	idx,
	showLikes = true,
}: {
	track: ITrack & LibraryTrackItem
	idx: number
	showLikes: boolean
}) => {
	const { setMusicId } = useMusicPlayer()
	const router = useRouter()
	const pathname = usePathname()

	return (
		<tr className='group hover:bg-subtle transition'>
			<td className={`py-1 px-6 text-neutral-400 ${idx === 0 ? 'pt-6' : ''}`}>
				<span className='w-10 relative'>
					<span className='group-hover:opacity-0 opacity-100'>{idx + 1}</span>
					<Play
						className='group-hover:opacity-100 opacity-0 fill-white stroke-0 w-[15px] absolute inset-0'
						onClick={() => setMusicId(t.id)}
					/>
				</span>
			</td>
			<td
				className={`py-1 flex gap-3 items-center  ${idx === 0 ? 'pt-6' : ''}`}>
				{!pathname.includes('albums') && (
					<img
						src={t.album.images[0].url}
						alt={t.name}
						className='w-10 h-10 rounded'
					/>
				)}
				<span>
					<p
						className='font-medium text-base cursor-pointer hover:underline'
						onClick={() => router.push(`/tracks/${t.id}`)}>
						{t.name}
					</p>
					<p className='text-base flex gap-[.5px]'>
						{t.artists.map((artist: IArtist, index: number) => (
							<Link
								key={index}
								href={`/artists/${artist.id}`}
								className='comma hover:underline text-sm opacity-80 group-hover:text-white group-hover:opacity-100'>
								{artist.name}
							</Link>
						))}
					</p>
				</span>
			</td>
			<td
				className={`py-1 opacity-80 text-sm group-hover:opacity-100 ${
					idx === 0 ? 'pt-6' : ''
				}`}>
				{spotifyPlays({
					id: t.id,
					popularity: 50,
				})}
			</td>
			{showLikes && (
				<td
					className={`py-1 px-4 text-neutral-400 text-center opacity-0 group-hover:opacity-100 ${
						idx === 0 ? 'pt-6' : ''
					}`}>
					<LikeUnlikeButton track={t} isLiked={Boolean(t.likedAt)} />
				</td>
			)}
			<td
				className={`py-1 px-4 text-neutral-400 text-sm font-semibold ${
					idx === 0 ? 'pt-6' : ''
				}`}>
				{formatDurationHuman(t.duration_ms, 'short')}
			</td>
		</tr>
	)
}
const SkeletonRow = () => {
	return (
		<tr>
			<td className='py-1 w-10'>
				<span className='w-full rounded h-10 inline-block bg-spotify/10 animate-pulse'></span>
			</td>
			<td className='py-1 w-5/12'>
				<span className='w-full rounded h-10 inline-block bg-spotify/10 animate-pulse'></span>
			</td>
			<td className='py-1 w-4/12'>
				<span className='w-full rounded h-10 inline-block bg-spotify/10 animate-pulse'></span>
			</td>
			<td className='py-1 w-3/12'>
				<span className='w-full rounded h-10 inline-block bg-spotify/10 animate-pulse'></span>
			</td>
			<td className='py-1 w-3/12'>
				<span className='w-full rounded h-10 inline-block bg-spotify/10 animate-pulse'></span>
			</td>
		</tr>
	)
}
