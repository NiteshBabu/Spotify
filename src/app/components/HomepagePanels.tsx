'use client'
import { SpotifyButton } from '@/components/ui/SpotifyButtons'
import { useIsMounted } from '@/hooks/useIsMounted'
import { useMusicPlayer } from '@/store/musicPlayer'
import { ChevronLeftIcon, PanelRightCloseIcon } from 'lucide-react'
import { ReactNode, useEffect, useRef, useState } from 'react'
import {
	ImperativePanelHandle,
	Panel,
	PanelGroup,
	PanelResizeHandle,
} from 'react-resizable-panels'
import Sidebar from './Library/Library'

function HomepagePanels({ children }: { children: ReactNode }) {
	const [collapsed, setCollapsed] = useState(true)
	const isMounted = useIsMounted()
const { musicId } = useMusicPlayer()
	const playerPanelRef = useRef<ImperativePanelHandle>(null)

	useEffect(() => {
		if (musicId) playerPanelRef.current?.expand()
		else playerPanelRef.current?.collapse()
	}, [musicId])

	if (!isMounted) {
		return <div className='h-screen w-full' />
	}
	return (
		<PanelGroup
			className='gap-2 min-h-screen'
			autoSaveId='homepage-wrapper'
			direction='vertical'>
			<Panel defaultSize={85}>
				<PanelGroup
					autoSaveId='homepage'
					direction='horizontal'
					className='gap-1'>
					<Panel
						defaultSize={20}
						minSize={10}
						maxSize={20}
						className='p-4 pr-0 pb-0 bg-background rounded-xl'>
						<Sidebar />
					</Panel>
					<PanelResizeHandle />
					<Panel defaultSize={60} className='bg-background rounded-xl'>
						<div className='max-h-screen overflow-y-auto pb-52'>{children}</div>
					</Panel>
					<PanelResizeHandle />
					<Panel
						className={`${
							collapsed ? 'hover:-translate-x-1 translate-x-1' : ''
						} bg-background rounded-xl relative duration-300 group overflow-hidden`}
						defaultSize={20}
						maxSize={20}
						collapsible
						collapsedSize={3}
						onExpand={() => setCollapsed(false)}
						onCollapse={() => setCollapsed(true)}
						ref={playerPanelRef}>
						<button
							className={`${
								!collapsed ? 'hidden' : ''
							} my-auto cursor-pointer opacity-60 hover:opacity-80 hover:scale-110 duration-300 absolute inset-0 z-10`}
							onClick={() => playerPanelRef.current?.expand()}>
							<ChevronLeftIcon size={30} />
						</button>
						<div
							className={`h-full flex flex-col duration-300 ${
								collapsed ? 'opacity-0 group-hover:opacity-50' : 'opacity-100'
							}`}>
							<button
								className={`p-2 hover:opacity-80 duration-300 cursor-pointer ${
									collapsed ? 'opacity-0' : 'opacity-60 '
								}`}
								onClick={() => playerPanelRef.current?.collapse()}>
								<PanelRightCloseIcon />
							</button>
							{musicId ? (
								<iframe
									className='absolute -bottom-12 h-100 w-full'
									data-testid='embed-iframe'
									src={`https://open.spotify.com/embed/track/${musicId}`}
									frameBorder='0'
									allowFullScreen={true}
									allow='autoplay;clipboard-write; encrypted-media; fullscreen; picture-in-picture'
									loading='lazy'></iframe>
							) : (
								<div
									className={`my-auto p-1 text-center grid gap-4 w-full ${
										collapsed ? 'opacity-0' : 'opacity-100 duration-500'
									}`}>
									<p>Nothing to show here, wanna search something?</p>

									<SpotifyButton
										type='premium'
										className='w-fit mx-auto'
										onClick={() => {
											;(
												document.querySelector('#spotify-search') as HTMLElement
											)?.focus()
										}}>
										Search
									</SpotifyButton>
								</div>
							)}
						</div>
					</Panel>
				</PanelGroup>
			</Panel>
			<Panel defaultSize={15} className=''>
				{musicId ? (
					<iframe
						className='h-30 w-[99%] mx-auto'
						data-testid='embed-iframe'
						src={`https://open.spotify.com/embed/track/${musicId}`}
						frameBorder='0'
						allowFullScreen={true}
						allow='autoplay;clipboard-write; encrypted-media; fullscreen; picture-in-picture'
						loading='lazy'></iframe>
				) : (
					<div
						className={`my-auto p-1 text-center grid gap-4 w-full ${
							collapsed ? 'opacity-0' : 'opacity-100 duration-500'
						}`}>
						<p>Nothing to show here, wanna search something?</p>

						<SpotifyButton
							type='premium'
							className='w-fit mx-auto'
							onClick={() => {
								;(
									document.querySelector('#spotify-search') as HTMLElement
								)?.focus()
							}}>
							Search
						</SpotifyButton>
					</div>
				)}
			</Panel>
		</PanelGroup>
	)
}

export default HomepagePanels
