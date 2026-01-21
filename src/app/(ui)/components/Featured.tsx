'use client'

import { SpotifyButton } from '@/components/ui/SpotifyButtons'
import { playlistsQuery } from '@/hooks/queries'
import { useMusicPlayer } from '@/store/musicPlayer.store'
import Link from 'next/link'
import { useEffect } from 'react'

function Featured() {
	const { data: featured, isPending } = playlistsQuery.useFeatured()
	const { setMusic } = useMusicPlayer()

	useEffect(() => {
		if (!featured?.[0]?.color?.hex) return
		document.documentElement.style.setProperty(
			'--bg-color',
			featured[0].color.hex,
		)
	}, [featured])

	return (
		<section>
			<div className='relative z-10 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4'>
				{!isPending
					? featured?.map((album) => (
							<Link
								key={album.id}
								href={`/albums/${album.id}`}
								className='
                  group flex items-center gap-4 h-16 rounded
                  bg-white/5 backdrop-blur-xl backdrop-saturate-150
                  shadow-[0_8px_24px_rgba(0,0,0,0.35)]
                  hover:bg-white/20 transition
                '
								onMouseEnter={() =>
									document.documentElement.style.setProperty(
										'--bg-color',
										album.color.hex,
									)
								}
								onMouseLeave={() =>
									document.documentElement.style.setProperty(
										'--bg-color',
										featured?.[0]?.color.hex,
									)
								}>
								<img
									src={album.image}
									alt={album.title}
									className='h-full w-16 object-cover rounded-l'
								/>

								<div className='flex-1 text-sm font-bold text-white line-clamp-2'>
									{album.title}
								</div>

								<div className='opacity-0 group-hover:opacity-100 transition px-4'>
									<SpotifyButton
										buttonType='play'
										onClick={(e) => {
											e.preventDefault()
											setMusic(album)
										}}
									/>
								</div>
							</Link>
						))
					: Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} />)}
			</div>
			<div className='pointer-events-none absolute inset-0 h-1/3 bg-linear-to-b from-(--bg-color)/60 to-transparent transition-colors duration-700' />
		</section>
	)
}

export default Featured

const Skeleton = () => (
	<div className='h-16 rounded bg-spotify/10 animate-pulse' />
)
