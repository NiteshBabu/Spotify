'use client'

import { useQuery } from '@tanstack/react-query'

export default function ArtistOverviewPanel({ artist }: { artist: any }) {
	const { data: bio } = useQuery({
		queryFn: () => getArtistBio(artist?.name),
		queryKey: ['spotify', 'artist', 'bio', artist],
		enabled: !!artist,
	})

	const monthlyListeners = generateMonthlyListeners()
	const cities = getTopCities()
	const globalRank = getFakeRank()

	return (
		<div className='flex gap-12'>
			<div className='grid h-[540px] rounded overflow-hidden hover:scale-[1.01] duration-300 max-w-1/2'>
				<img
					src={artist?.images[0].url}
					alt={artist?.name}
					className='col-start-1 row-start-1 brightness-50 w-full min-h-full object-cover object-center'
				/>
				<p className='col-start-1 row-start-1 z-10 w-3/4 p-10 mt-auto'>{bio}</p>
			</div>
			<div className='w-72 shrink-0 text-neutral-200 space-y-6 text-right'>
				{/* Rank */}
				<div className='bg-spotify text-black text-center px-3 py-4 rounded-xl'>
					<p className='text-xl font-bold'>#{globalRank}</p>
					<p className='text-sm'>in the world</p>
				</div>

				{/* Followers */}
				<div>
					<p className='text-3xl font-bold'>
						{artist?.followers.total.toLocaleString()}
					</p>
					<p className='text-neutral-400 text-sm'>Followers</p>
				</div>

				{/* Monthly listeners */}
				<div>
					<p className='text-3xl font-bold'>
						{monthlyListeners.toLocaleString()}
					</p>
					<p className='text-neutral-400 text-sm'>Monthly Listeners</p>
				</div>

				{/* Cities */}
				<div className='space-y-3'>
					{cities.map((c) => (
						<div key={c.city}>
							<p className='font-medium'>{c.city}</p>
							<p className='text-neutral-400 text-sm'>
								{c.listeners.toLocaleString()} listeners
							</p>
						</div>
					))}
				</div>
			</div>
		</div>
	)
}

export async function getArtistBio(name: string) {
	const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(
		name
	)}`

	try {
		const res = await fetch(url)
		if (!res.ok) return null

		const data = await res.json()

		return data.extract || null
	} catch {
		return null
	}
}

export function generateMonthlyListeners() {
	const min = 5_000_000
	const max = 80_000_000
	return Math.floor(Math.random() * (max - min) + min)
}

export function getTopCities() {
	const cities = [
		{ city: 'London, GB', listeners: 1600000 },
		{ city: 'Jakarta, ID', listeners: 1150000 },
		{ city: 'Mexico City, MX', listeners: 960000 },
		{ city: 'Sydney, AU', listeners: 900000 },
		{ city: 'Los Angeles, US', listeners: 880000 },
	]

	return cities
}

export function getFakeRank() {
	return Math.floor(Math.random() * 100) + 1
}
