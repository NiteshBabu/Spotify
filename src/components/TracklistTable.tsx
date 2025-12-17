import { IArtist } from '@/interfaces/artist'
import { ITrack } from '@/interfaces/track'
import { formatDurationHuman } from '@/utils'
import { ClockIcon, Play } from 'lucide-react'
import { useRouter } from 'next/navigation'

function TracklistTable({
	tracks,
	isFetching,
}: {
	tracks: ITrack[] | undefined
	isFetching?: boolean
}) {
	const router = useRouter()
	return (
		<table className='w-full text-left mx-4'>
			<thead className='border-b border-b-gray-600'>
				<tr className='opacity-60'>
					<th className='py-3 font-medium px-4'>#</th>
					<th className='py-3 font-medium'>Title</th>
					<th className='py-3 font-medium px-4'>Singers</th>
					<th className='py-3 font-medium px-4'>
						<ClockIcon size={15} />
					</th>
				</tr>
			</thead>
			<tbody>
				{!isFetching ? (
					tracks?.map((t: any, idx: number) => (
						<tr
							key={t.id}
							className='group hover:bg-neutral-800/60 transition cursor-pointer'
							onClick={() => router.push(`/tracks/${t.id}`)}>
							<td
								className={`py-1 px-4 text-neutral-400 w-10 ${
									idx === 0 ? 'pt-6' : ''
								}`}>
								<span className='w-10'>
									<span className='group-hover:hidden'>{idx + 1}</span>
									<Play className='group-hover:block hidden fill-white stroke-0 w-[15px]' />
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
									<p className='font-medium text-base'>{t.name}</p>
									<p className='opacity-60 text-base'>
										{t.artists.map((artist: IArtist) => artist.name).join(', ')}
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
			<td className='py-1 px-1 w-10'>
				<span className='w-full rounded h-10 inline-block bg-spotify/10 animate-pulse'></span>
			</td>
			<td className='py-1 px-4 w-5/12'>
				<span className='w-full rounded h-10 inline-block bg-spotify/10 animate-pulse'></span>
			</td>
			<td className='py-1 px-4 w-4/12'>
				<span className='w-full rounded h-10 inline-block bg-spotify/10 animate-pulse'></span>
			</td>
			<td className='py-1 px-4 w-3/12'>
				<span className='w-full rounded h-10 inline-block bg-spotify/10 animate-pulse'></span>
			</td>
		</tr>
	))
}
