'use client'

import { updatePlaylist } from '@/lib/user.action'
import { useQueryClient } from '@tanstack/react-query'
import { MusicIcon, PenIcon } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'

type Playlist = {
	id: string
	name: string
	description?: string | null
	image?: string | null
}
export function PlaylistEditor({
	playlist,
}: {
	playlist: Playlist & { liked: string; length: number }
}) {
	const [name, setName] = useState(playlist.name)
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
				{playlist.liked ? (
					<img src='/liked-songs.png' alt='' />
				) : playlist.image ? (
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

				{playlist.liked ? (
					<>
						<h1 className='text-7xl font-bold'>Liked Songs</h1>
						<p className='opacity-90 flex gap-3'>
							<Link href='/profile' className='hover:underline'>Nishu</Link>
							{playlist.length <= 1
								? `${playlist.length} song`
								: `${playlist.length} songs`}
						</p>
					</>
				) : (
					<>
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
					</>
				)}
			</div>
		</div>
	)
}
