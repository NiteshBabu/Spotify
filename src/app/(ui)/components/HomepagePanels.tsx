'use client'

import { useIsMounted } from '@/hooks/useIsMounted'
import { useLayoutStore } from '@/store/layout.store'
import { useMusicPlayer } from '@/store/musicPlayer.store'
import { ReactNode, useEffect, useRef } from 'react'
import {
	ImperativePanelHandle,
	Panel,
	PanelGroup,
	PanelResizeHandle,
} from 'react-resizable-panels'
import Library from './Library/Library'
import Player from './Player'

export default function HomepagePanels({ children }: { children: ReactNode }) {
	const isMounted = useIsMounted()
	const { music } = useMusicPlayer()

	const {
		libraryMode,
		toggleLibrary,
		expandPlayer,
		collapsePlayer,
		isPlayerCollapsed,
	} = useLayoutStore()

	const libraryRef = useRef<ImperativePanelHandle>(null)
	const contentRef = useRef<ImperativePanelHandle>(null)
	const playerRef = useRef<ImperativePanelHandle>(null)

	useEffect(() => {
		if (libraryMode === 'expanded') {
			libraryRef.current?.resize(100)
			contentRef.current?.collapse()
			playerRef.current?.collapse()
		} else {
			libraryRef.current?.resize(25)
			contentRef.current?.resize(65)
			playerRef.current?.resize(25)
		}
	}, [libraryMode])

	useEffect(() => {
		if (!isPlayerCollapsed) {
			playerRef.current?.expand()
			expandPlayer()
		} else {
			playerRef.current?.collapse()
			collapsePlayer()
		}
	}, [isPlayerCollapsed])

	useEffect(() => {
		if (music) {
			playerRef.current?.expand()
			expandPlayer()
		}
	}, [music])

	if (!isMounted) return <div className='h-screen w-full' />

	return (
		<PanelGroup
			direction='vertical'
			autoSaveId='homepage-wrapper'
			className='min-h-screen'>
			<Panel defaultSize={100}>
				<PanelGroup direction='horizontal' autoSaveId='homepage'>
					<Panel
						ref={libraryRef}
						defaultSize={20}
						minSize={10}
						maxSize={libraryMode === 'normal' ? 20 : undefined}
						className='bg-background rounded-sm pl-4 pt-4'>
						<Library onToggleExpand={toggleLibrary} />
					</Panel>

					{libraryMode === 'normal' && <PanelResizeHandle />}

					<Panel ref={contentRef} defaultSize={75} minSize={0}>
						<div className='overflow-y-auto pb-52 bg-background mx-2 h-screen rounded-sm relative'>
							{children}
						</div>
					</Panel>

					<PanelResizeHandle />

					<Panel
						ref={playerRef}
						collapsible
						collapsedSize={3}
						defaultSize={isPlayerCollapsed ? 3 : 20}
						maxSize={20}
						minSize={3}
						onCollapse={collapsePlayer}
						onExpand={expandPlayer}
						className={`${
							isPlayerCollapsed ? 'hover:-translate-x-1 translate-x-1' : ''
						} bg-background rounded-sm relative duration-300 group overflow-hidden`}>
						<Player />
					</Panel>
				</PanelGroup>
			</Panel>

			{/* <Panel defaultSize={16}>
				<iframe
					className='w-full h-[80px] rounded-none'
					data-testid='embed-iframe'
					src={`https://open.spotify.com/embed/track/${music?.id}?theme=0`}
					frameBorder='0'
					allowFullScreen={true}
					style={{
						borderRadius: 0,
					}}
					allow='autoplay;clipboard-write; encrypted-media; fullscreen; picture-in-picture'
					loading='lazy'></iframe>
			</Panel> */}
		</PanelGroup>
	)
}
