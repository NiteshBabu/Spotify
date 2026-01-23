import { IArtistExternal } from '../page'
import { ArtistSocials } from './ArtistSocials'

export function ArtistStats({ artist }: { artist: IArtistExternal }) {
	return (
		<div className='flex flex-col gap-8'>
			<div className='space-y-8 mb-6'>
				<div className='flex items-center gap-4'>
					<div className='bg-blue-600 rounded-full px-3 py-1 text-xs w-[100px] text-center aspect-square grid place-content-center'>
						<span className='block font-bold text-2xl font-secondary'>
							#{artist.stats.worldRank}
						</span>
						in the world
					</div>
				</div>
				<div className='text-3xl font-bold font-secondary'>
					{artist.followers.total.toLocaleString()}
					<p className='text-sm opacity-60 font-medium'>Followers</p>
				</div>
				<div className='text-3xl font-bold font-secondary'>
					{artist.stats.monthlyListeners.toLocaleString()}
					<p className='text-sm opacity-60 font-medium'>Monthly Listeners</p>
				</div>
			</div>
			<div className='space-y-4 mb-6'>
				{artist?.stats.topCities.items.map((c) => (
					<div key={c.city}>
						<p className='font-bold'>{c.city}</p>
						<p className='text-white/60 text-sm font-medium'>
							{c.numberOfListeners.toLocaleString()} listeners
						</p>
					</div>
				))}
			</div>
			<ArtistSocials artist={artist} />
		</div>
	)
}
