'use client'

import { LikeUnlikeButton } from '@/components/LikeUnlikeButton'
import { SpotifyButton } from '@/components/ui/SpotifyButtons'
import { SpotifyMarquee } from '@/components/ui/SpotifyMarquee'
import { useLikedSongs } from '@/hooks/queries/tracks'
import { useMusicPlayer } from '@/store/musicPlayer.store'
import { ChevronDownIcon, EllipsisIcon, ShareIcon } from 'lucide-react'
import Link from 'next/link'
import { toast } from 'sonner'
import TrackNodeContextMenu from './Library/components/NodeContextMenus/TrackNodeContextMenu'

interface MobilePlayerProps {
	onClose: () => void
}

export default function MobilePlayer({ onClose }: MobilePlayerProps) {
	const { music } = useMusicPlayer()
	const { data: likedSongs } = useLikedSongs()
	const isLiked = likedSongs?.some((l) => l.trackId === music?.id)

	if (!music) {
		return (
			<div className='h-full flex flex-col items-center justify-center p-6 text-center gap-4'>
				<p className='text-white/60'>Nothing to show here, wanna search something?</p>
				<SpotifyButton
					buttonType='premium'
					className='w-fit'
					onClick={() => {
						onClose()
						;(document.querySelector('#spotify-search') as HTMLElement)?.focus()
					}}>
					Search
				</SpotifyButton>
			</div>
		)
	}

	return (
		<div className='h-full flex flex-col bg-linear-to-b from-black/95 to-black p-6 overflow-y-auto'>
			{/* Header */}
			<div className='flex items-center justify-between mb-8'>
				<button onClick={onClose} className='text-white/60 hover:text-white transition-colors'>
					<ChevronDownIcon size={32} />
				</button>
				<TrackNodeContextMenu item={music} dropdown>
					<button className='text-white/60 hover:text-white transition-colors'>
						<EllipsisIcon size={28} />
					</button>
				</TrackNodeContextMenu>
			</div>

			{/* Album Art */}
			{music.image && (
				<div className='w-full aspect-square mb-8 rounded-lg overflow-hidden shadow-2xl'>
					<img src={music.image} alt={music.title} className='w-full h-full object-cover' />
				</div>
			)}

			{/* Track Info */}
			<div className='flex justify-between items-start gap-4 mb-8'>
				<div className='flex-1 min-w-0'>
					<SpotifyMarquee>
						<Link
							href={music.href || '#'}
							className='text-white font-bold text-3xl hover:underline block mb-2'>
							{music.title}
						</Link>
					</SpotifyMarquee>
					<SpotifyMarquee>
						<div className='flex gap-1 flex-wrap'>
							{music.subtitles?.map((sub, i) => (
								<Link
									key={i}
									href={sub.href || '#'}
									className='text-white/70 text-lg hover:underline hover:text-white'>
									{sub.text}
									{i < (music.subtitles?.length || 0) - 1 && ','}
								</Link>
							))}
						</div>
					</SpotifyMarquee>
				</div>
				<div className='flex gap-4 items-center shrink-0'>
					<button
						title='Share'
						onClick={() => {
							window.navigator.clipboard.writeText(
								music?.href ?? window.location.toString()
							)
							toast('Link copied to clipboard')
						}}
						className='text-white/60 hover:text-white transition-colors'>
						<ShareIcon size={28} />
					</button>
					<LikeUnlikeButton track={music} isLiked={isLiked ?? false} />
				</div>
			</div>

			{/* Note about playback */}
			<div className='text-center text-white/50 text-sm'>
				<p>Audio playback is controlled from the bottom player</p>
			</div>
		</div>
	)
}
