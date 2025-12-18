'use client'
import { useIsMounted } from '@/hooks/useIsMounted'
import { useMusicPlayer } from '@/store/musicPlayer'
import { ChevronLeftIcon, ListCollapseIcon } from 'lucide-react'
import { ReactNode, useEffect, useRef, useState } from 'react'
import {
	ImperativePanelHandle,
	Panel,
	PanelGroup,
	PanelResizeHandle,
} from 'react-resizable-panels'
import Sidebar from './Sidebar'

function HomepagePanels({ children }: { children: ReactNode }) {
	const [playerSize, setPlayerSize] = useState(2)
	const [collapsed, setCollapsed] = useState(true)
	const isMounted = useIsMounted()
	const { musicId } = useMusicPlayer()
	const playerPanelRef = useRef<ImperativePanelHandle>(null)

	useEffect(() => {
		musicId && playerPanelRef.current?.expand()
	}, [musicId])

	if (!isMounted) {
		return <div className='h-screen w-full' />
	}
	return (
		<PanelGroup
			autoSaveId='homepage'
			direction='horizontal'
			className='gap-1 m-2'>
			<Panel
				defaultSize={20}
				minSize={10}
				maxSize={20}
				className='p-5 bg-background rounded-xl'>
				<Sidebar />
			</Panel>
			<PanelResizeHandle />
			<Panel defaultSize={70} className='bg-background rounded-xl'>
				<div className='max-h-screen overflow-y-auto pb-52'>{children}</div>
			</Panel>
			<PanelResizeHandle />
			<Panel
				className={`${
					collapsed ? 'hover:-translate-x-1 translate-x-1' : ''
				} bg-background rounded-xl relative  duration-300 group`}
				defaultSize={20}
				maxSize={20}
				collapsible
				collapsedSize={3}
				onExpand={() => setCollapsed(false)}
				onCollapse={() => setCollapsed(true)}
				minSize={2}
				ref={playerPanelRef}>
				<button
					className={`${
						!collapsed ? 'hidden' : ''
					} my-auto cursor-pointer opacity-60 hover:opacity-80 hover:scale-110 duration-300 absolute inset-0 z-10`}
					onClick={() => playerPanelRef.current?.expand()}>
					<ChevronLeftIcon size={30} />
				</button>
				<div
					className={`h-full flex flex-col justify-between  duration-300 ${
						collapsed ? 'opacity-0 group-hover:opacity-50' : 'opacity-100'
					}`}>
					<button
						className={`p-2 hover:opacity-80 duration-300 cursor-pointer ${
							collapsed ? 'opacity-0' : 'opacity-60 '
						}`}
						onClick={() => playerPanelRef.current?.collapse()}>
						<ListCollapseIcon />
					</button>
					<iframe
						className='absolut z-[99] bg-none!'
						data-testid='embed-iframe'
						src={`https://open.spotify.com/embed/track/${musicId}`}
						width='100%'
						height='430'
						frameBorder='0'
						allowFullScreen={true}
						style={{
							bottom: '-4.4rem',
							left: '0',
						}}
						allow='autoplay;clipboard-write; encrypted-media; fullscreen; picture-in-picture'
						loading='lazy'></iframe>
				</div>
			</Panel>
		</PanelGroup>
	)
}

export default HomepagePanels
