import { LikeUnlikeButton } from '@/components/LikeUnlikeButton'
import { IArtist } from '@/interfaces/artist'
import { ITrack } from '@/interfaces/track'
import { formatDurationHuman } from '@/lib/utils'
import { useMusicPlayer } from '@/store/musicPlayer'
import { ClockIcon, Play } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

function TracklistTable({
	tracks,
	isFetching,
	likedSongs,
}: {
	tracks: ITrack[] | undefined
	isFetching?: boolean
	likedSongs: string[]
}) {
	if (!isFetching && !tracks) return null

	const rows: ITrack[] | null = isFetching
		? Array.from({ length: 5 })
		: tracks ?? []

	return (
		<table className='w-full text-left'>
			<thead className='border-b border-b-gray-600'>
				<tr className='opacity-60'>
					<th className='py-3 font-medium px-4'>#</th>
					<th className='py-3 font-medium'>Title</th>
					<th className='py-3 font-medium px-4'>Singers</th>
					<th className='py-3 font-medium px-4'>Liked</th>
					<th className='py-3 font-medium px-4'>
						<ClockIcon size={15} />
					</th>
				</tr>
			</thead>
			<tbody>
				{rows.map((row, idx) =>
					isFetching ? (
						<SkeletonRow key={idx} />
					) : (
						<TrackRow
							key={idx}
							track={row}
							idx={idx}
							isLiked={likedSongs.includes(row.id)}
						/>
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
	isLiked,
}: {
	track: ITrack
	idx: number
	isLiked: boolean
}) => {
	const { setMusicId } = useMusicPlayer()
	const router = useRouter()
	return (
		<tr key={t.id} className='group hover:bg-neutral-800/60 transition'>
			<td
				className={`py-1 px-6 text-neutral-400 w-10 ${
					idx === 0 ? 'pt-6' : ''
				}`}>
				<span className='w-10 relative'>
					<span className='group-hover:opacity-0 opacity-100'>{idx + 1}</span>
					<Play
						className='group-hover:opacity-100 opacity-0 fill-white stroke-0 w-[15px] absolute inset-0'
						onClick={() => setMusicId(t.id)}
					/>
				</span>
			</td>
			<td className={`py-1 flex gap-3 items-center ${idx === 0 ? 'pt-6' : ''}`}>
				{t.album && (
					<img
						src={t.album?.images?.[0].url}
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
					<p className=' text-base'>
						{t.artists.map((artist: IArtist, index: number) => (
							<Link
								key={index}
								href={`/artists/${artist.id}`}
								className='comma hover:underline text-sm'>
								{artist.name}
							</Link>
						))}
					</p>
				</span>
			</td>
			<td className={`py-1 px-4 text-neutral-400 ${idx === 0 ? 'pt-6' : ''}`}>
				{t.artists.map((a: any) => a.name).join(', ')}
			</td>
			<td className={`py-1 px-4 text-neutral-400 ${idx === 0 ? 'pt-6' : ''}`}>
				<LikeUnlikeButton track={t} isLiked={isLiked} />
			</td>
			<td
				className={`py-1 px-4 text-neutral-400 text-sm ${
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
