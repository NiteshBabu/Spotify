'use client'

import TracklistTable from '@/components/TracklistTable'
import { useAlbum } from '@/hooks/useSpotify'
import { formatDurationHuman } from '@/utils'
import { useParams } from 'next/navigation'

export default function AlbumPage() {
	const { id } = useParams()
	const { data: album, isFetching } = useAlbum(id as string)

	return (
		<div>
			<div className='relative w-full overflow-hidden'>
				<div
					className='absolute inset-0 bg-cover bg-center blur-3xl'
					style={{
						backgroundImage: `url(${album?.images[0].url})`,
					}}
				/>
				<div className='absolute inset-0 bg-black/50 mix-blend-multiply'></div>

				<div className='relative z-10 h-full flex items-end px-8 py-10 space-y-12'>
					<div className='flex gap-8 items-end'>
						<img
							src={album?.images[0].url}
							className='w-60 h-60 rounded'
							alt={album?.name}
						/>

						<div className='flex flex-col justify-end'>
							<p className='uppercase text-sm font-semibold text-neutral-400'>
								Album
							</p>

							<h1 className='text-5xl font-bold mt-2'>{album?.name}</h1>
							<div className='text-lg mt-3 text-neutral-300'>
								{album?.artists.map((artist) => artist.name).join(', ')} ·{' '}
								{album?.total_tracks} songs · {album?.release_date} ·{' '}
								{formatDurationHuman(
									album?.tracks.items.reduce(
										(totalDuration, track) => totalDuration + track.duration_ms,
										0
									)
								)}
							</div>
							<div className='flex items-center gap-4 mt-6'>
								<button className='px-6 py-2 bg-green-500 rounded-full text-black font-semibold hover:scale-105 transition'>
									Play
								</button>

								<button className='text-neutral-300 hover:text-white transition text-xl'>
									♡
								</button>

								<button className='text-neutral-300 hover:text-white transition text-2xl'>
									⋯
								</button>
							</div>
						</div>
					</div>
				</div>
			</div>
			<div className='rounded-xl -ml-4 p-8'>
				<TracklistTable tracks={album?.tracks.items} />
			</div>
		</div>
	)
}
