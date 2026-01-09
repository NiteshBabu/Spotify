'use client'

import { IPlaylist } from '@/interfaces/playlists'
import { ITrack } from '@/interfaces/track'
import { getPlaylist, updatePlaylist } from '@/lib/dal/playlist.action'
import { LibraryRootItem, LibraryTrackItem } from '@/lib/parseSpotifyItems'
import { formatDurationHuman } from '@/lib/utils'
import { useQueryClient } from '@tanstack/react-query'
import { MusicIcon, PenIcon } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'

export type PlaylistItem = {
	playlist: IPlaylist & LibraryRootItem
	tracks: (ITrack & LibraryTrackItem)[]
	user: Awaited<ReturnType<typeof getPlaylist>>['user']
	source: 'local' | 'external'
}

export function PlaylistEditor({
	playlistItem: { playlist, tracks, user, source },
}: {
	playlistItem: PlaylistItem
}) {
	const [name, setName] = useState(playlist.name ?? playlist.title)
	const [description, setDescription] = useState(playlist.description ?? '')
	const [editingName, setEditingName] = useState(false)
	const [editingDesc, setEditingDesc] = useState(false)
	const queryClient = useQueryClient()
	async function save() {
		await updatePlaylist(playlist.id, {
			name,
			description,
		})
		queryClient.invalidateQueries({
			queryKey: ['spotify', 'playlists'],
		})
	}

	return (
		<div className='flex gap-6'>
			<div className='h-52 w-52 bg-subtle shadow-2xl rounded-md overflow-hidden flex items-center justify-center text-sm group'>
				{playlist.image ? (
					<img src={playlist.image} alt='' />
				) : (
					<>
						<MusicIcon size={50} className='group-hover:hidden block' />
						<div className='group-hover:grid gap-1 place-content-center hidden '>
							<PenIcon size={50} className='mx-auto' />
							<p>Choose photo</p>
						</div>
					</>
				)}
			</div>
			<div className='flex flex-col gap-2 justify-end'>
				<span className='text-xs uppercase opacity-60'>Playlist</span>
				{editingName ? (
					<input
						autoFocus
						value={name}
						onChange={(e) => setName(e.target.value)}
						onBlur={() => {
							setEditingName(false)
							save()
						}}
						onKeyDown={(e) => {
							if (e.key === 'Enter') {
								setEditingName(false)
								save()
							}
						}}
						className='text-7xl font-bold bg-transparent outline-none'
					/>
				) : (
					<h1
						className='text-7xl font-bold cursor-pointer hover:underline'
						onClick={() => setEditingName(true)}>
						{name}
					</h1>
				)}

				{editingDesc ? (
					<textarea
						autoFocus
						value={description}
						onChange={(e) => setDescription(e.target.value)}
						onBlur={() => {
							setEditingDesc(false)
							save()
						}}
						className='bg-transparent outline-none resize-none opacity-80 h-6'
					/>
				) : (
					<p
						className='opacity-70 cursor-pointer hover:opacity-100'
						onClick={() => setEditingDesc(true)}>
						{description || 'Add a description'}
					</p>
				)}
				<div className='flex gap-2 items-baseline'>
					<Link href='/profile' className='hover:underline w-[15ch] truncate'>
						{user?.username ?? user?.email}
					</Link>
					<p className='opacity-60 text-sm'>
						{tracks.length <= 1
							? `${tracks.length} song`
							: `${tracks.length} songs`}
						,{' '}
						{formatDurationHuman(
							tracks.reduce(
								(totalDuration, track) => totalDuration + track.duration_ms,
								0
							) ?? 0
						)}
					</p>
				</div>
			</div>
		</div>
	)
}
