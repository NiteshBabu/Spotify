'use client'

import { useSearchDebounced } from '@/hooks/useSearchDebounced'
import { IAlbum } from '@/interfaces/albums'
import { IArtist } from '@/interfaces/artist'
import { IPlaylist } from '@/interfaces/playlists'
import { ITrack } from '@/interfaces/track'
import { addToPlaylist } from '@/lib/dal/playlist.action'
import { LibraryItemBase, LibraryRootItem } from '@/lib/parseSpotifyItems'
import { useQueryClient } from '@tanstack/react-query'
import { PlusCircleIcon, SearchIcon } from 'lucide-react'
import Link from 'next/link'
import { ChangeEvent, useEffect, useState } from 'react'
import { toast } from 'sonner'

export function DynamicSearch({ playlist }: { playlist: LibraryRootItem }) {
	const [query, setQuery] = useState('')
	const [open, setOpen] = useState(false)
	const { data, isLoading } = useSearchDebounced(query)
	const queryClient = useQueryClient()
	useEffect(() => {
		const handler = (e: MouseEvent) => {
			const target = e.target as HTMLElement | null
			if (!target?.closest('.search-wrapper')) {
				setOpen(false)
			}
		}
		window.addEventListener('click', handler)
		return () => window.removeEventListener('click', handler)
	}, [])

	function handleChange(e: ChangeEvent<HTMLInputElement>) {
		setQuery(e.target.value)
		!open && setOpen(true)
	}

	const handlePlaylistTrackUpdate = (track: ITrack) => {
		toast.promise(
			() => addToPlaylist(playlist.id, track as ITrack & LibraryItemBase),
			{
				success: (res) => {
					queryClient.invalidateQueries({
						queryKey: ['spotify', 'library'],
					})
					queryClient.invalidateQueries({
						queryKey: ['spotify', 'playlists', playlist.id],
					})
					return 'Nice choice, keep going!'
				},
				error: 'Something went wrong!',
			}
		)
	}

	return (
		<div className='flex items-center flex-1 outline-none border-2 border-transparent rounded-sm px-4 h-13 bg-elevated/60 hover:bg-elevated hover:border-primary focus-within:border-primary focus-within:bg-elevated duration-300 group relative'>
			<SearchIcon className='opacity-60 group-hover:opacity-100 duration-300' />
			<input
				type='text'
				placeholder='What do you want to play?'
				className='bg-transparent outline-none text-primary w-full ml-3 placeholder:text-secondary font-semibold text-base'
				onChange={handleChange}
			/>
			{open && (
				<div className='absolute left-0 right-0 top-full mt-2 bg-elevated rounded-xl shadow-xl z-50 p-4 pr-0 max-h-90 overflow-y-auto'>
					{query.length > 0 && (
						<div className='w-full mt-2'>
							{isLoading && (
								<div className='p-3 text-sm opacity-60'>Searching…</div>
							)}
							{data && (
								<>
									{data.tracks && data.tracks.items.length > 0 && (
										<div className='mb-4'>
											<p className='text-xs opacity-70 mb-1'>Tracks</p>
											{data.tracks?.items.map((track: ITrack) => (
												<div
													className='flex justify-between items-center hover:bg-elevated-secondary p-2 rounded-md'
													key={track.id}>
													<Link
														href={`/tracks/${track.id}`}
														className='flex items-center gap-3 flex-1'>
														<img
															src={track.album.images[0]?.url}
															className='w-13 h-13 rounded-md'
															referrerPolicy='no-referrer'
														/>
														<div>
															<p className='font-semibold'>{track.name}</p>
															<p className='text-xs opacity-60'>
																{track.artists[0]?.name}
															</p>
														</div>
													</Link>
													<Link
														href={`/albums/${track.album.id}`}
														className='text-sm flex-1 hover:underline'>
														{track.album.name}
													</Link>
													<button
														onClick={() => handlePlaylistTrackUpdate(track)}>
														<PlusCircleIcon className='cursor-pointer opacity-60 hover:opacity-100 duration-300 hover:scale-110' />
													</button>
												</div>
											))}
										</div>
									)}

									{data.artists && data.artists.items.length > 0 && (
										<div className='mb-4'>
											<p className='text-xs opacity-70 mb-1'>Artists</p>
											{data.artists.items.map((artist: IArtist) => (
												<Link
													key={artist.id}
													href={`/artists/${artist.id}`}
													className='flex items-center gap-3 p-2 hover:bg-elevated-secondary rounded-md'>
													<img
														src={artist.images?.[0]?.url}
														className='w-13 h-13 rounded-full'
													/>
													<p className='font-semibold'>{artist.name}</p>
												</Link>
											))}
										</div>
									)}

									{data.albums && data.albums.items.length > 0 && (
										<div className='mb-4'>
											<p className='text-xs opacity-70 mb-1'>Albums</p>
											{data.albums.items.map((album: IAlbum) => (
												<Link
													key={album.id}
													href={`/albums/${album.id}`}
													className='flex items-center gap-3 p-2 hover:bg-elevated-secondary rounded-md'>
													<img
														src={album.images?.[0]?.url}
														className='w-13 h-13 rounded-md'
														referrerPolicy='no-referrer'
													/>
													<p className='text-sm truncate'>{album.name}</p>
												</Link>
											))}
										</div>
									)}

									{data.playlists && data.playlists.items.length > 0 && (
										<div>
											<p className='text-xs opacity-70 mb-1'>Playlists</p>
											{data.playlists.items.map(
												(pl: IPlaylist) =>
													pl && (
														<Link
															key={pl.id}
															href={`/playlists/${pl.id}`}
															className='flex items-center gap-3 p-2 hover:bg-elevated-secondary rounded-md'>
															<img
																src={pl.images?.[0]?.url}
																className='w-13 h-13 rounded-md'
															/>
															<p className='text-sm truncate'>{pl.name}</p>
														</Link>
													)
											)}
										</div>
									)}
								</>
							)}
						</div>
					)}
				</div>
			)}
		</div>
	)
}
