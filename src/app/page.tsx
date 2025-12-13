import { IAlbum } from '@/interfaces/albums'
import { spotifyFetch } from '@/lib/spotify.server'
import Image from 'next/image'
import Link from 'next/link'

export default async function Home() {
	const featuredAlbums = (await spotifyFetch('browse/new-releases?market=US'))
		.albums.items
	return (
		<div className='max-h-screen overflow-y-auto'>
			<div className='px-8 pb-32 overflow-x-auto'>
				<div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-12'>
					{featuredAlbums?.slice(0, 6).map((album: IAlbum) => (
						<Link
							key={album.id}
							href={`/albums/${album.id}`}
							className='group flex items-center gap-4 bg-[#303030] hover:bg-[#3a3a3a] transition rounded-md p-4'>
							<img
								src={album.images[0].url}
								alt={album.name}
								className='w-16 h-16 rounded object-cover'
							/>

							<div className='flex-1 font-semibold'>{album.name}</div>

							{/* Play button */}
							<div className='opacity-0 group-hover:opacity-100 transition'>
								<button className='bg-spotify/80 hover:bg-spotify w-12 h-12 rounded-full duration-200 shadow-xl flex items-center justify-center'>
									▶️
								</button>
							</div>
						</Link>
					))}
				</div>

				<section className='mb-12'>
					<h2 className='text-2xl font-bold mb-4'>Latest Songs</h2>

					<div className='flex gap-6 overflow-x-auto scrollbar-hide pb-4'>
						{featuredAlbums.reverse().map((song) => (
							<div
								key={song.id}
								className='group min-w-[160px] bg-[#181818] p-4 rounded-lg hover:bg-[#242424] transition cursor-pointer'>
								<div className='relative'>
									<Image
										width={100}
										height={100}
										src={song.images[0].url}
										alt={song.name}
										className='rounded-md w-full aspect-square object-cover'
									/>

									<button className='absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition bg-[#1db954] w-10 h-10 rounded-full flex justify-center items-center text-black shadow-lg'>
										▶
									</button>
								</div>

								<h3 className='font-semibold text-sm mt-3'>{song.name}</h3>
								<p className='text-xs text-gray-400'>
									{song.duration_ms
										? `${Math.floor(song.duration_ms / 60000)}:${String(
												Math.floor((song.duration_ms % 60000) / 1000)
										  ).padStart(2, '0')}`
										: '—'}
								</p>
							</div>
						))}
					</div>
				</section>
				<div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-12'>
					{featuredAlbums?.slice(0, 6).map((album: IAlbum) => (
						<Link
							key={album.id}
							href={`/albums/${album.id}`}
							className='group flex items-center gap-4 bg-[#303030] hover:bg-[#3a3a3a] transition rounded-md p-4'>
							<img
								src={album.images[0].url}
								alt={album.name}
								className='w-16 h-16 rounded object-cover'
							/>

							<div className='flex-1 font-semibold'>{album.name}</div>

							{/* Play button */}
							<div className='opacity-0 group-hover:opacity-100 transition'>
								<button className='bg-spotify/80 hover:bg-spotify w-12 h-12 rounded-full duration-200 shadow-xl flex items-center justify-center'>
									▶️
								</button>
							</div>
						</Link>
					))}
				</div>
			</div>
		</div>
	)
}
