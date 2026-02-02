'use client'

import { SpotifyButton } from '@/components/ui/SpotifyButtons'
import { IEntityType } from '@/interfaces/spotify'
import { LibraryModeIcons, LibraryOrderBy } from '@/lib/constants'
import { cn } from '@/lib/utils'
import { useLayoutStore } from '@/store/layout.store'
import { useLibraryStore } from '@/store/library.store'
import { dropTargetForElements } from '@atlaskit/pragmatic-drag-and-drop/element/adapter'
import { useUser } from '@clerk/nextjs'
import {
	ChevronDown,
	ChevronLeft,
	FolderIcon,
	LibraryIcon,
	Maximize2,
	Minimize2,
	PlusIcon,
	SearchIcon,
} from 'lucide-react'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { CreateFolderPopup } from './components/CreateFolderPopup'
import { CreatePlaylistPopup } from './components/CreatePlaylistPopup'
import { Filters } from './components/Filters'
import LibraryLayout, { useAvailableTypes } from './components/LibraryLayout'
import LibraryContextMenu from './components/NodeContextMenus/LibraryContextMenu'
import { useLibraryData } from './hooks/useLibraryData'

export interface IFilters {
	type: IEntityType
}

export default function Library({
	onToggleExpand,
}: {
	onToggleExpand: () => void
}) {
	const { isSignedIn } = useUser()
	const items = useLibraryData()
	const availableTypes = useAvailableTypes(items)

	const {
		mode,
		search,
		setSearch,
		orderBy,
		currentFolderId,
		currentFolderName,
		goBack,
		canGoBack,
	} = useLibraryStore()
	const { libraryMode, collapseLibrary } = useLayoutStore()
	const [librarySearchOpen, setLibrarySearchOpen] = useState(false)
	const libSearchRef = useRef<HTMLInputElement>(null)
	const backButtonRef = useRef<HTMLButtonElement>(null)
	const [isBackButtonDragOver, setIsBackButtonDragOver] = useState(false)

	const isInFolder = currentFolderId !== null

	// Setup drag-over for back button
	useEffect(() => {
		const element = backButtonRef.current
		if (!element || !isInFolder) return

		let dragOverTimeout: NodeJS.Timeout | null = null

		return dropTargetForElements({
			element,
			onDragEnter: () => {
				setIsBackButtonDragOver(true)
				// Navigate back after hovering for a short time
				dragOverTimeout = setTimeout(() => {
					goBack()
				}, 800) // 800ms delay before navigating back
			},
			onDragLeave: () => {
				setIsBackButtonDragOver(false)
				if (dragOverTimeout) {
					clearTimeout(dragOverTimeout)
					dragOverTimeout = null
				}
			},
			onDrop: () => {
				setIsBackButtonDragOver(false)
				if (dragOverTimeout) {
					clearTimeout(dragOverTimeout)
					dragOverTimeout = null
				}
			},
		})
	}, [isInFolder, goBack])

	return (
		<div className='h-full flex flex-col text-sm group/library relative @container'>
			<div className='pr-4'>
				{isSignedIn && (
					<div className='flex gap-2 items-center justify-between mb-4'>
						<div className='flex items-center font-semibold text-base gap-2 duration-300'>
							{isInFolder ? (
								<button
									ref={backButtonRef}
									onClick={goBack}
									disabled={!canGoBack()}
									className={cn(
										'rounded-full p-1 text-primary cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed hover:bg-subtle duration-200',
										isBackButtonDragOver && 'bg-spotify/20 scale-110'
									)}>
									<ChevronLeft size={24} className='stroke-[1.5px]' />
								</button>
							) : (
								<button
									className='pr-1 cursor-pointer opacity-80 hover:opacity-100 hover:brightness-125 -ml-7 group-hover/library:ml-0 duration-300'
									onClick={collapseLibrary}>
									<LibraryIcon
										size={18}
										className='opacity-0 group-hover/library:opacity-100 duration-300'
									/>
								</button>
							)}
							<span className='line-clamp-1'>{currentFolderName}</span>
						</div>

						<div className='flex items-center gap-2 pr-10'>
							<CreatePlaylistPopup
								trigger={
									<button
										className='flex gap-1 rounded-full bg-accent items-center justify-between px-4 py-2 cursor-pointer hover:brightness-125 duration-300 font-bold'
										title='Create Playlist'>
										<PlusIcon size={20} className='stroke-2 opacity-80' />
										<span className='hidden @min-[300px]:flex'>
											Create
										</span>
									</button>
								}
							/>

							<CreateFolderPopup
								trigger={
									<button
										className='flex gap-1 rounded-full bg-accent items-center justify-between px-4 py-2 cursor-pointer hover:brightness-125 duration-300 font-bold'
										title='Create Folder'>
										<FolderIcon size={20} className='stroke-2 opacity-80' />
									</button>
								}
							/>

							<button
								className='p-2 hover:bg-subtle rounded-full cursor-pointer absolute top-0 right-2'
								title={
									libraryMode === 'normal'
										? 'Expand Your Library'
										: 'Minimise Your Library'
								}
								onClick={onToggleExpand}>
								{libraryMode === 'normal' ? (
									<Maximize2 size={18} />
								) : (
									<Minimize2 size={18} />
								)}
							</button>
						</div>
					</div>
				)}
				{isSignedIn && (
					<div
						className={cn(
							libraryMode === 'expanded' && 'flex justify-between'
						)}>
						<Filters availableTypes={availableTypes} />
						<div className='flex flex-wrap-reverse items-center justify-between gap-x-10 mb-2'>
							<div className='relative'>
								<SearchIcon
									onClick={() => {
										setLibrarySearchOpen((old) => !old)
										libSearchRef.current?.focus()
									}}
									className={cn('cursor-pointer z-10 opacity-60 absolute left-1 top-1/2 -translate-y-1/2', librarySearchOpen && "pointer-events-none")}
									size={20}
								/>
								<input
									placeholder='Search in your library'
									type='search'
									className={cn(
										'bg-subtle rounded py-1 outline-none duration-300 max-w-0 text-white',
										librarySearchOpen && 'min-w-fit px-3 pl-8'
									)}
									onChange={(e) => setSearch(e.target.value)}
									onBlur={() => {
										if (search) return
										setLibrarySearchOpen(false)
									}}
									ref={libSearchRef}
									value={search}
								/>
							</div>

							<div className='ml-auto'>
								<LibraryContextMenu>
									<div className='flex items-center gap-1 opacity-60 hover:scale-105 hover:opacity-100 cursor-pointer duration-300'>
										<span className='hidden @min-[200px]:flex'>
											{LibraryOrderBy[orderBy]}
										</span>
										{LibraryModeIcons[mode]}
									</div>
								</LibraryContextMenu>
							</div>
						</div>
					</div>
				)}
				{!isSignedIn && (
					<div className='grid gap-4'>
						<p className='font-semibold text-base'>Your Library</p>
						<div className='grid gap-2 bg-subtle rounded-md px-4 py-3'>
							<p className='text-base font-bold'>Create your first playlist</p>
							<p className='text-mfd'>It's easy, we'll help you</p>

							<Link href='/sign-in'>
								<SpotifyButton
									buttonType='premium'
									className='mt-4 w-fit font-bold text-black'>
									Create Playlist
								</SpotifyButton>
							</Link>
						</div>
					</div>
				)}
			</div>

			{isSignedIn && <LibraryLayout />}
		</div>
	)
}

function FolderItem({ name, playlistCount }: any) {
	return (
		<div className='flex items-center gap-3 p-2 rounded hover:bg-neutral-800 cursor-pointer'>
			<div className='w-10 h-10 bg-neutral-800 rounded flex items-center justify-center'>
				<FolderIcon />
			</div>
			<div className='flex flex-col'>
				<span className='font-medium'>{name}</span>
				<span className='text-neutral-400 text-xs'>
					{playlistCount} playlists
				</span>
			</div>

			<ChevronDown size={16} className='ml-auto text-neutral-400' />
		</div>
	)
}
