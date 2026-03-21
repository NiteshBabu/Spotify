'use client'

import TracklistTable from '@/components/TracklistTable'
import { albumsQuery, tracksQuery } from '@/hooks/queries'
import Link from 'next/link'

interface TrackAlbumSectionProps {
	albumId: string
	albumName: string
	albumImage: string
}

export function TrackAlbumSection({
	albumId,
	albumName,
	albumImage,
}: TrackAlbumSectionProps) {
	const { data: liked } = tracksQuery.useLikedSongs()
	const { data: album, isFetching: albumIsFetching } =
		albumsQuery.useAlbum(albumId)

	return (
		<section className='p-4 md:p-8 relative'>
			<div
				className='absolute inset-0 bg-cover bg-center brightness-[.3] blur-3xl z-0 h-[10rem]'
				style={{
					backgroundImage: `url(${albumImage})`,
				}}></div>
			<div className='z-10 relative'>
				<h2 className='text-md font-bold mb-4'>
					In the Album{' '}
					<Link
						href={`/albums/${albumId}`}
						className='text-white! hover:underline'>
						<span className='text-2xl ml-2 font-secondary'>{albumName}</span>
					</Link>
				</h2>
				<div className='rounded-xl'>
					<TracklistTable
						tracks={album?.tracks.items.map((t) => ({
							...t,
							album,
						}))}
						likedSongs={liked ?? []}
						isFetching={albumIsFetching}
					/>
				</div>
			</div>
		</section>
	)
}
