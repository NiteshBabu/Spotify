import { LikeUnlikeButton } from '@/components/LikeUnlikeButton'
import { IArtist } from '@/interfaces/artist'
import { ITrack } from '@/interfaces/track'
import { getLikedSongs } from '@/lib/user.action'
import { formatDurationHuman } from '@/lib/utils'
import { useMusicPlayer } from '@/store/musicPlayer'
import { useQuery } from '@tanstack/react-query'
import { ClockIcon, Play } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

function TracklistTable({
	tracks,
	isFetching,
}: {
	tracks: ITrack[] | undefined
	isFetching?: boolean
}) {
	const { setMusicId } = useMusicPlayer()
	const router = useRouter()

	const { data: liked, isFetching: likedIsFetching } = useQuery({
		queryFn: getLikedSongs,
		queryKey: ['spotify', 'liked-songs'],
	})

	if (!isFetching && !tracks) return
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
				{!isFetching ? (
					tracks?.map((t: any, idx: number) => (
						<tr key={t.id} className='group hover:bg-neutral-800/60 transition'>
							<td
								className={`py-1 px-6 text-neutral-400 w-10 ${
									idx === 0 ? 'pt-6' : ''
								}`}>
								<span className='w-10 relative'>
									<span className='group-hover:opacity-0 opacity-100'>
										{idx + 1}
									</span>
									<Play
										className='group-hover:opacity-100 opacity-0 fill-white stroke-0 w-[15px] absolute inset-0'
										onClick={() => setMusicId(t.id)}
									/>
								</span>
							</td>
							<td
								className={`py-1 flex gap-3 items-center ${
									idx === 0 ? 'pt-6' : ''
								}`}>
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
							<td
								className={`py-1 px-4 text-neutral-400 ${
									idx === 0 ? 'pt-6' : ''
								}`}>
								{t.artists.map((a: any) => a.name).join(', ')}
							</td>
							<td
								className={`py-1 px-4 text-neutral-400 ${
									idx === 0 ? 'pt-6' : ''
								}`}>
								<LikeUnlikeButton
									trackId={t.id}
									liked={liked?.includes(t.id)}
								/>
							</td>
							<td
								className={`py-1 px-4 text-neutral-400 text-sm ${
									idx === 0 ? 'pt-6' : ''
								}`}>
								{formatDurationHuman(t.duration_ms, 'short')}
							</td>
						</tr>
					))
				) : (
					<Skeleton />
				)}
			</tbody>
		</table>
	)
}

export default TracklistTable

const Skeleton = () => {
	return Array.from({ length: 5 }).map((_, index) => (
		<tr key={index}>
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
	))
}
