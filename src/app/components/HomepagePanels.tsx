'use client'
import { useIsMounted } from '@/hooks/useIsMounted'
import { ReactNode } from 'react'
import { Panel, PanelGroup, PanelResizeHandle } from 'react-resizable-panels'
import Sidebar from './Sidebar'

function HomepagePanels({ children }: { children: ReactNode }) {
	const isMounted = useIsMounted()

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
				maxSize={30}
				className='p-5 bg-background rounded-xl'>
				<Sidebar />
			</Panel>
			<PanelResizeHandle />
			<Panel defaultSize={80} className='bg-background rounded-xl'>
				<div className='max-h-screen overflow-y-auto pb-52'>{children}</div>
			</Panel>
		</PanelGroup>
	)
}

export default HomepagePanels
