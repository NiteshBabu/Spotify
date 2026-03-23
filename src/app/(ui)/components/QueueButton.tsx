"use client"

import { PlayingAnimation } from '@/components/PlayingAnimation'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { LibraryItemBase } from '@/lib/parseSpotifyItems'
import { cn } from '@/lib/utils'
import { useMusicPlayer } from '@/store/musicPlayer.store'
import { draggable, dropTargetForElements } from '@atlaskit/pragmatic-drag-and-drop/element/adapter'
import { GripVertical, ListMusic } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import TrackNodeContextMenu from './Library/components/NodeContextMenus/TrackNodeContextMenu'

interface QueueItemProps {
	track: LibraryItemBase & { type: 'track' }
	index: number
	isPlaying: boolean
	onReorder: (fromIndex: number, toIndex: number) => void
}

function QueueItem({ track, index, isPlaying, onReorder }: QueueItemProps) {
	const ref = useRef<HTMLDivElement>(null)
	const [isDragging, setIsDragging] = useState(false)
	const [isOver, setIsOver] = useState(false)
	const { setMusic, queue } = useMusicPlayer()

	useEffect(() => {
		const element = ref.current
		if (!element) return

		const cleanup1 = draggable({
			element,
			getInitialData: () => ({ index, track }),
			onDragStart: () => setIsDragging(true),
			onDrop: () => setIsDragging(false),
		})

		const cleanup2 = dropTargetForElements({
			element,
			getData: () => ({ index }),
			canDrop: ({ source }) => {
				const sourceIndex = (source.data as any).index
				return sourceIndex !== index
			},
			onDragEnter: () => setIsOver(true),
			onDragLeave: () => setIsOver(false),
			onDrop: ({ source }) => {
				setIsOver(false)
				const sourceIndex = (source.data as any).index
				if (sourceIndex !== index) {
					onReorder(sourceIndex, index)
				}
			},
		})

		return () => {
			cleanup1()
			cleanup2()
		}
	}, [index, track, onReorder])

	const handleClick = () => {
		setMusic(track, queue, index)
	}

	return (
		<div
			ref={ref}
			className={cn(
				'flex items-center gap-3 px-3 py-2 rounded-md cursor-pointer group hover:bg-white/10 transition-colors',
				isDragging && 'opacity-50',
				isOver && 'bg-white/20',
				isPlaying && 'bg-white/10'
			)}
			onClick={handleClick}
		>
			<div className="cursor-grab active:cursor-grabbing opacity-50 group-hover:opacity-100 text-white">
				<GripVertical size={16} />
			</div>
			<div className="w-10 h-10 shrink-0 rounded overflow-hidden bg-white/5">
				{(track.image || (track as any).album?.images?.[0]?.url) ? (
					<img
						src={track.image || (track as any).album?.images?.[0]?.url}
						alt={track?.title || (track as any)?.name || 'Track'}
						className="w-full h-full object-cover"
					/>
				) : (
					<div className="w-full h-full bg-white/10 flex items-center justify-center">
						<ListMusic size={16} className="text-white/40" />
					</div>
				)}
			</div>
			<div className="flex-1 min-w-0">
				<div
					className={cn(
						'text-sm truncate hover:underline cursor-pointer font-medium',
						isPlaying ? 'text-green-500 font-medium' : 'text-white'
					)}
					style={{ color: isPlaying ? '#1db954' : 'white' }}
				>
					{track?.title || (track as any)?.name || `Track ${index + 1}`}
				</div>
				{track.subtitles && track.subtitles.length > 0 ? (
					<div className="flex gap-1 text-xs text-white/60 truncate">
						{track.subtitles.map((subtitle, idx) =>
							subtitle.href ? (
								<Link
									key={idx}
									href={subtitle.href}
									className="hover:underline hover:text-white comma"
									onClick={(e) => e.stopPropagation()}
								>
									{subtitle.text}
								</Link>
							) : (
								<span key={idx} className="comma">{subtitle.text}</span>
							)
						)}
					</div>
				) : (
					<div className="text-xs text-white/60">
						{(track as any)?.artists?.[0]?.name || 'Unknown Artist'}
					</div>
				)}
			</div>
		</div>
	)
}

export default function QueueButton() {
	const { queue, music, reorderQueue } = useMusicPlayer()
	const [open, setOpen] = useState(false)

	return (
		<Sheet open={open} onOpenChange={setOpen}>
			<SheetTrigger asChild>
				<button
					title="Queue"
					className="md:opacity-60 hover:opacity-100 transition-opacity"
				>
					<ListMusic size={24} className='md:w-5' />
				</button>
			</SheetTrigger>
			<SheetContent side={'left'} className="w-[90%] sm:max-w-xl overflow-hidden flex flex-col gap-0">
				<SheetHeader>
					<SheetTitle className="text-white flex gap-2">
						<ListMusic />
						Your Queue</SheetTitle>
				</SheetHeader>
				<div className="flex-1 overflow-y-auto -mx-6 px-2 md:px-6 space-y-1 mt-4">
					{queue.length === 0 ? (
						<div className="text-center text-white/60 py-8">
							<ListMusic size={48} className="mx-auto mb-3 opacity-50" />
							<p>No songs in queue</p>
						</div>
					) : (
						<>
							{music && (
								<div className="mb-6">
									<h3 className="text-xs uppercase text-white/60 font-semibold mb-3">
										Now Playing
									</h3>
									<div className="flex items-center gap-4 px-3 py-3 rounded-md bg-white/10">
										<div className="w-14 h-14 shrink-0 rounded overflow-hidden bg-white/5 shadow-lg">
											{(music.image || (music as any).album?.images?.[0]?.url) ? (
												<img
													src={music.image || (music as any).album?.images?.[0]?.url}
													alt={music.title}
													className="w-full h-full object-cover"
												/>
											) : (
												<div className="w-full h-full bg-white/10 flex items-center justify-center">
													<ListMusic size={20} className="text-white/40" />
												</div>
											)}
										</div>
										<div className="flex-1 min-w-0">
											<div className="flex items-center gap-2 mb-1">
												<div className="text-base font-semibold truncate text-green-500">
													{music.title}
												</div>
												<PlayingAnimation className="shrink-0" />
											</div>
											{music.subtitles && music.subtitles.length > 0 && (
												<div className="flex gap-1 text-sm text-white/60 truncate">
													{music.subtitles.map((subtitle, idx) =>
														subtitle.href ? (
															<Link
																key={idx}
																href={subtitle.href}
																className="hover:underline hover:text-white comma"
															>
																{subtitle.text}
															</Link>
														) : (
															<span key={idx} className="comma">{subtitle.text}</span>
														)
													)}
												</div>
											)}
										</div>
									</div>
								</div>
							)}
							<div>
								<h3 className="text-xs uppercase text-white/60 font-semibold mb-2 px-3">
									Next in Queue ({queue.length} {queue.length === 1 ? 'song' : 'songs'})
								</h3>
								{queue.length === 0 ? (
									<div className="text-white text-center py-4">Queue is empty</div>
								) : (
									<div className="space-y-1">
										{queue.map((track, index) => (
											<TrackNodeContextMenu
												item={track as any}
												key={`${track?.id || index}-${index}`}
												queueIndex={index}
											>
												<QueueItem
													track={track}
													index={index}
													isPlaying={music?.id === track?.id}
													onReorder={reorderQueue}
												/>
											</TrackNodeContextMenu>
										))}
									</div>
								)}
							</div>
						</>
					)}
				</div>
			</SheetContent>
		</Sheet>
	)
}
