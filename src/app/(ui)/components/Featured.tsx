'use client'

import { SpotifyButton } from '@/components/ui/SpotifyButtons'
import { playlistsQuery } from '@/hooks/queries'
import { useMusicPlayer } from '@/store/musicPlayer.store'
import Link from 'next/link'
import { useEffect, useMemo } from 'react'

function Featured() {
	const { data: featured, isPending } = playlistsQuery.useFeatured()
	const { setMusic } = useMusicPlayer()

	const shuffledFeatured = useMemo(() => {
		if (!featured) return []
		return [...featured].sort(() => Math.random() - .5)
	}, [featured])

	useEffect(() => {
		const firstItem = shuffledFeatured?.[0] as any
		if (!firstItem?.color?.hex) return
		document.documentElement.style.setProperty(
			'--bg-color',
			firstItem.color.hex,
		)
	}, [shuffledFeatured])

	return (
		<section className='@container'>
			<div className='relative z-10 grid @sm:grid-cols-2 @xl:grid-cols-3 @5xl:grid-cols-4 gap-3 @md:gap-4'>
				{!isPending
					? shuffledFeatured.map((album) => {
						const albumWithColor = album as any
						const firstFeatured = featured?.[0] as any
						return (
						<Link
							key={album.id}
							href={`/albums/${album.id}`}
							className='
                  group flex items-center gap-2 @md:gap-4 h-14 @7xl:h-20 rounded-sm
                  bg-white/5 backdrop-blur-xl backdrop-saturate-150
                  shadow-[0_8px_24px_rgba(0,0,0,0.35)]
                  hover:bg-white/20 transition overflow-hidden
                '
							onMouseEnter={() =>
								document.documentElement.style.setProperty(
									'--bg-color',
									albumWithColor.color?.hex || '#1a1a1a',
								)
							}
							onMouseLeave={() =>
								document.documentElement.style.setProperty(
									'--bg-color',
									firstFeatured?.color?.hex || '#1a1a1a',
								)
							}>
							<img
								src={album.image}
								alt={album.title}
								className='h-full object-cover rounded-md-l aspect-square'
							/>

							<div className='flex-1 text-xs @7xl:text-md font-bold text-white line-clamp-2'>
								{album.title}
							</div>

							<div className='opacity-0 group-hover:opacity-100 transition px-2 @7xl:px-4 absolute right-0'>
								<SpotifyButton
									buttonType='play'
									className='h-10 w-10 @7xl:h-12 @7xl:w-12'
									onClick={(e) => {
										e.preventDefault()
										setMusic(album)
									}}
								/>
							</div>
						</Link>
						)
					})
					: Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} />)}
			</div>
			<div className='pointer-events-none absolute inset-0 h-1/3 bg-linear-to-b from-(--bg-color)/60 to-transparent transition-colors duration-700' />
		</section>
	)
}

export default Featured

const Skeleton = () => (
	<div className='h-14 @md:h-16 @lg:h-20 rounded-sm bg-spotify/10 animate-pulse' />
)
