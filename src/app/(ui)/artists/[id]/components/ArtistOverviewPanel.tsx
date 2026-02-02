'use client'

import { IArtistExternal } from '../page'

export default function ArtistOverviewPanel({
	artist,
}: {
	artist: IArtistExternal
}) {
	return (
		<div className='grid h-[500px] rounded-sm overflow-hidden hover:scale-[1.01] duration-300 w-3/4 relative'>
			<img
				src={artist?.imageContent.gallery.items?.[0].sources?.[0]?.url}
				alt={artist?.name}
				className='col-start-1 row-start-1 w-full min-h-full object-cover object-center'
			/>
			<div className='flex items-center gap-4 absolute right-10 top-10 z-10'>
				<div className='bg-blue-600 rounded-full px-3 py-1 text-xs w-[100px] text-center aspect-square grid place-content-center'>
					<span className='block font-bold text-2xl'>
						#{artist.stats.worldRank}
					</span>
					in the world
				</div>
			</div>
			<div className='col-start-1 row-start-1 z-10 w-3/4 p-6 mt-auto flex flex-col gap-2 text-left'>
				<p className='font-bold'>
					{artist?.followers.total.toLocaleString()} monthly listeners
				</p>
				<p className='line-clamp-3'>{artist?.profile.biography.text}</p>
			</div>
			<div className='absolute inset-0 -bg-linear-45 from-black/60 to-transparent'></div>
		</div>
	)
}
