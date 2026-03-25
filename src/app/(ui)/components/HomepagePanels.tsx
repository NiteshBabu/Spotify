'use client'

import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet'
import { useIsMobile } from '@/hooks/useIsMobile'
import { useIsMounted } from '@/hooks/useIsMounted'
import { useLayoutStore } from '@/store/layout.store'
import { useMusicPlayer } from '@/store/musicPlayer.store'
import { ReactNode, useEffect, useRef, useState } from 'react'
import {
	ImperativePanelHandle,
	Panel,
	PanelGroup,
	PanelResizeHandle,
} from 'react-resizable-panels'
import Library from './Library/Library'
import MobilePlayer from './MobilePlayer'
import Player from './Player'
import PlayerControls from './PlayerControls'

export default function HomepagePanels({ children }: { children: ReactNode }) {
	const isMounted = useIsMounted()
	const isMobile = useIsMobile()
	const { music } = useMusicPlayer()
	const [isMobilePlayerOpen, setIsMobilePlayerOpen] = useState(false)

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
		<>
			<PanelGroup
				direction='vertical'
				autoSaveId='homepage-wrapper'
				className='min-h-[calc(100vh-4rem)] h-[calc(100vh-4rem)]'>
				<Panel maxSize={90}>
					<PanelGroup direction='horizontal' autoSaveId='homepage'>
						<Panel
							ref={libraryRef}
							defaultSize={20}
							minSize={10}
							maxSize={libraryMode === 'normal' ? 20 : undefined}
							className='hidden md:block bg-background rounded-sm pl-4 pt-4'>
							<Library onToggleExpand={toggleLibrary} />
						</Panel>

						{libraryMode === 'normal' && <PanelResizeHandle className='hidden md:block' />}

						<Panel ref={contentRef} defaultSize={75} minSize={0}>
							<div className='overflow-y-auto pb-32 md:pb-54 bg-background md:mx-2 h-full rounded-sm relative'>
								{children}
							</div>
						</Panel>

						<PanelResizeHandle className='hidden md:block' />

						<Panel
							ref={playerRef}
							collapsible
							collapsedSize={3}
							defaultSize={isPlayerCollapsed ? 3 : 20}
							maxSize={20}
							minSize={3}
							onCollapse={collapsePlayer}
							onExpand={expandPlayer}
							className={`hidden md:block ${isPlayerCollapsed ? 'hover:-translate-x-1 translate-x-1' : ''
								} bg-background rounded-sm relative duration-300 group overflow-hidden`}>
					{!isMobile && <Player />}
						</Panel>
					</PanelGroup>
				</Panel>
				<Panel maxSize={10} className='hidden md:block'>
					<PlayerControls onOpenMobilePlayer={() => setIsMobilePlayerOpen(true)} />
				</Panel>
			</PanelGroup>

			<div className='md:hidden fixed bottom-0 left-0 right-0 z-40'>
				<PlayerControls onOpenMobilePlayer={() => setIsMobilePlayerOpen(true)} />
			</div>
			
			{isMobile && (
				<div className='md:hidden absolute -z-50 opacity-0 pointer-events-none'>
					<Player />
				</div>
			)}
			
			<Sheet open={isMobilePlayerOpen} onOpenChange={setIsMobilePlayerOpen}>
				<SheetContent side='bottom' className='p-0 border-white/10 md:hidden overflow-hidden bg-none [&>button]:hidden'>
					<SheetTitle className='sr-only'>Now Playing</SheetTitle>
					<MobilePlayer onClose={() => setIsMobilePlayerOpen(false)} />
				</SheetContent>
			</Sheet>
		</>
	)
}
