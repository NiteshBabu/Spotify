'use client'
import { useIsMounted } from '@/hooks/use-is-mounted'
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
			<Panel defaultSize={80} className='p-5 bg-background rounded-xl '>
				{children}
			</Panel>
		</PanelGroup>
	)
}

export default HomepagePanels
