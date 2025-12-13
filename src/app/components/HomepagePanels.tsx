'use client'
import { ReactNode } from 'react'
import { Panel, PanelGroup, PanelResizeHandle } from 'react-resizable-panels'
import Sidebar from './Sidebar'

function HomepagePanels({ children }: { children: ReactNode }) {
	return (
		<PanelGroup
			autoSaveId='example'
			direction='horizontal'
			className='gap-1 m-2'>
			<Panel
				defaultSize={15}
				minSize={10}
				maxSize={30}
				className='p-5 bg-background rounded-xl'>
				<Sidebar />
			</Panel>
			<PanelResizeHandle />
			<Panel defaultSize={75} className='p-5 bg-background rounded-xl '>
				{children}
			</Panel>
		</PanelGroup>
	)
}

export default HomepagePanels
