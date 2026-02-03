'use client'

import { SpotifyButton } from '@/components/ui/SpotifyButtons'
import { albumsMutation } from '@/hooks/mutations'
import { albumsQuery } from '@/hooks/queries'
import { CircleCheck, PlusCircleIcon } from 'lucide-react'

interface AlbumSaveUnsaveProps {
	albumId: string
}

export function AlbumSaveUnsave({ albumId }: AlbumSaveUnsaveProps) {
	const { data: albumData } = albumsQuery.useAlbum(albumId)
	const isSaved = !!albumData?.savedAt
	const saveUnsaveAlbum = albumsMutation.useSaveUnsaveAlbum(albumId, isSaved)

	return (
		<>
			{isSaved ? (
				<SpotifyButton
					title='Remove from your library'
					onClick={() => saveUnsaveAlbum.mutate()}
					className='hover:scale-105'>
					<CircleCheck size={40} className='fill-spotify stroke-background' />
				</SpotifyButton>
			) : (
				<SpotifyButton
					title='Save to your library'
					onClick={() => saveUnsaveAlbum.mutate()}
					className='opacity-60 hover:opacity-100 hover:scale-105'>
					<PlusCircleIcon size={40} />
				</SpotifyButton>
			)}
		</>
	)
}
