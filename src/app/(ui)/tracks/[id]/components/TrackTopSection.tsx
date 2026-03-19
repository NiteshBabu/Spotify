import TrackNodeContextMenu from '@/app/(ui)/components/Library/components/NodeContextMenus/TrackNodeContextMenu'
import { IArtist } from '@/interfaces/artist'
import { ITrack } from '@/interfaces/track'
import { EllipsisIcon } from 'lucide-react'
import Link from 'next/link'
import { TrackLikeButton } from './TrackLikeButton'
import { TrackPlayButton } from './TrackPlayButton'

interface TrackTopSectionProps {
	track: ITrack
}

export function TrackTopSection({ track }: TrackTopSectionProps) {
	return (
		<>
			<div className='relative w-full overflow-hidden h-[20rem]'>
				<div
					className='absolute inset-0 bg-cover bg-center brightness-50'
					style={{
						backgroundImage: `url(${track.album?.images?.[0]?.url || 'https://placehold.co/300x300.png?text=Album'})`,
					}}
				/>

				<div className='absolute bottom-0 left-0 right-0 h-32 bg-linear-to-b from-transparent to-background'></div>

				<section className='relative z-10 h-full flex items-end px-8 py-10 space-y-12'>
					<div className='flex gap-8 items-end'>
						<img
							src={track.album?.images?.[0]?.url || 'https://placehold.co/300x300.png?text=Album'}
							alt={track.name}
							className='rounded-sm shadow-lg object-cover w-60 h-60'
						/>
						<div className='flex flex-col justify-end'>
							<p className='uppercase text-sm font-semibold text-neutral-400 font-secondary'>
								Song
							</p>

							<h1 className='text-6xl font-secondary mt-2 font-secondary'>
								{track.name}
							</h1>

							<p className='text-lg mt-1 text-neutral-300'>
								{track.artists.map((a: IArtist) => (
									<Link
										href={`/artists/${a.id}`}
										className="after:content-[','] last:after:content-[''] font-secondary hover:underline"
										key={a.id}>
										{a.name}
									</Link>
								))}
							</p>

							<div className='flex items-center gap-4 mt-6'>
								<TrackPlayButton track={track} />
								<TrackLikeButton trackId={track.id} />
								<TrackNodeContextMenu item={track} dropdown>
									<EllipsisIcon className='cursor-pointer opacity-60 hover:opacity-100 duration-300' />
								</TrackNodeContextMenu>
							</div>
						</div>
					</div>
				</section>
			</div>
		</>
	)
}
