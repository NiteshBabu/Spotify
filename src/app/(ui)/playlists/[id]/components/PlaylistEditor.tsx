'use client'

import PlaylistNodeContextMenu from '@/app/(ui)/components/Library/components/NodeContextMenus/PlaylistNodeContextMenu'
import { SpotifyButton } from '@/components/ui/SpotifyButtons'
import { IPlaylist } from '@/interfaces/playlists'
import { ITrack } from '@/interfaces/track'
import { getPlaylist, updatePlaylist } from '@/lib/dal/playlist.action'
import { LibraryRootItem, LibraryTrackItem } from '@/lib/parseSpotifyItems'
import { formatDurationHuman } from '@/lib/utils'
import { useMusicPlayer } from '@/store/musicPlayer.store'
import { useQueryClient } from '@tanstack/react-query'
import { EllipsisIcon, MusicIcon, PenIcon, ShuffleIcon } from 'lucide-react'
import Link from 'next/link'
import React, { useState } from 'react'

export type PlaylistItem = {
	playlist: IPlaylist & LibraryRootItem
	tracks: (ITrack & LibraryTrackItem)[]
	user: Awaited<ReturnType<typeof getPlaylist>>['user']
	source: 'local' | 'external'
}

export function PlaylistEditor({
	playlistItem: { playlist, color, tracks, user },
}: {
	playlistItem: PlaylistItem & { color: { hex: string } }
}) {
	const [name, setName] = useState(playlist.name ?? playlist.title)
	const [description, setDescription] = useState(playlist.description ?? '')
	const [editingName, setEditingName] = useState(false)
	const [editingDesc, setEditingDesc] = useState(false)
	const queryClient = useQueryClient()
	const { setMusic } = useMusicPlayer()

	const handleShuffle = () => {
		if (tracks && tracks.length > 0) {
			const randomIndex = Math.floor(Math.random() * tracks.length)
			const randomTrack = tracks[randomIndex]
			setMusic(randomTrack as any)
		}
	}

	async function save() {
		await updatePlaylist(playlist.id, {
			name,
			description,
		})
		queryClient.invalidateQueries({
			queryKey: ['spotify', 'library'],
		})
	}

	return (
		<>
			<div className='relative z-10'>
				<div className='flex gap-6 p-5 pt-10'>
					<div className='h-60 w-60 shadow-[0_8px_8px_rgba(0,0,0,.3)] rounded-sm overflow-hidden flex items-center justify-center shrink-0'>
						{playlist.image ? (
							<img src={playlist.image} alt='' />
						) : (
							<>
								<MusicIcon size={50} className='group-hover:hidden block' />
								<div className='group-hover:grid gap-1 place-content-center hidden'>
									<PenIcon size={50} className='mx-auto' />
									<p>Choose photo</p>
								</div>
							</>
						)}
					</div>
					<div className='flex flex-col gap-2 justify-end'>
						<span className='text-xs'>Playlist</span>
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
								className='text-5xl font-bold bg-transparent outline-none'
							/>
						) : (
							<>
								<h1
									className='text-5xl font-bold cursor-pointer hover:underline group'
									onClick={() => setEditingName(true)}>
									{name}
									<PenIcon
										className='inline opacity-0 group-hover:opacity-100'
										size={40}
									/>
								</h1>
							</>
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
							<>
								<p
									className='opacity-70 cursor-pointer hover:opacity-100 group'
									onClick={() => setEditingDesc(true)}>
									{description || 'Add a description'}
									<PenIcon
										className='inline opacity-0 group-hover:opacity-100 ml-2'
										size={16}
									/>
								</p>
							</>
						)}
						<div className='flex gap-2 items-baseline'>
							<Link
								href='/profile'
								className='hover:underline w-[15ch] truncate'>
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
										0,
									) ?? 0,
								)}
							</p>
						</div>
					</div>
				</div>
				<div className='flex gap-5 items-center px-5 pt-5'>
					<SpotifyButton buttonType='play' onClick={() => setMusic(playlist)} />
					<button onClick={handleShuffle} className='hover:scale-105 transition-transform cursor-pointer'>
						<ShuffleIcon size={30} className='opacity-60 hover:opacity-100' />
					</button>
					<PlaylistNodeContextMenu item={playlist} dropdown>
						<EllipsisIcon size={30} />
					</PlaylistNodeContextMenu>
				</div>
			</div>
			<div
				className='bg-linear-180 to-transparent inset top-0 left-0 absolute w-full h-130'
				style={
					{
						'--tw-gradient-from': color.hex,
					} as React.CSSProperties
				}></div>
		</>
	)
}
