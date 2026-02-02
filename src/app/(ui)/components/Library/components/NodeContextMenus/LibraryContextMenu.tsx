import { ContextMenuSeparator } from '@/components/ui/context-menu'
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from '@/components/ui/popover'
import { useLibraryStore } from '@/store/library.store'
import { Grid2x2Icon, Grid3x3Icon, ListIcon, MenuIcon } from 'lucide-react'
import { ReactNode } from 'react'

export default function LibraryContextMenu({
	children,
}: {
	children: ReactNode
}) {
	const { mode, setMode, setOrderBy } = useLibraryStore()
	const menuItems = [
		{
			label: 'Recent',
			onClick: () => setOrderBy('timestamp'),
		},
		{
			label: 'Alphabetical',
			onClick: () => setOrderBy('name'),
		},
		{
			type: 'separator',
		},
	]

	return (
		<Popover>
			<PopoverTrigger>{children}</PopoverTrigger>
			<PopoverContent className='w-58 bg-subtle p-1' align='end'>
				<div className=''>
					<p className='opacity-60 text-xs font-bold p-3'>Sort by</p>
					{menuItems.map((item, index) => {
						if (item.type === 'separator')
							return <ContextMenuSeparator key={index} />
						return (
							<button
								className='cursor-pointer w-full hover:bg-subtle-secondary rounded-sm group p-3 text-left text-sm'
								key={index}
								onClick={item.onClick}>
								{item.label}
							</button>
						)
					})}
				</div>
				<div className='grid grid-cols-4 place-content-center justify-items-center bg-black/40 p-1 rounded-md'>
					<MenuIcon
						size={30}
						className={`cursor-pointer rounded-sm px-2 py-1 w-full opacity-60 hover:opacity-100 ${
							mode === 'compact' ? 'bg-subtle brightness-150' : ''
						}`}
						onClick={() => setMode('compact')}
					/>
					<ListIcon
						size={30}
						className={`cursor-pointer rounded-sm px-2 py-1 w-full opacity-60 hover:opacity-100 ${
							mode === 'list' ? 'bg-subtle brightness-150' : ''
						}`}
						onClick={() => setMode('list')}
					/>
					<Grid3x3Icon
						size={30}
						className={`cursor-pointer rounded-sm px-2 py-1 w-full opacity-60 hover:opacity-100 ${
							mode === 'grid-compact' ? 'bg-subtle brightness-150' : ''
						}`}
						onClick={() => setMode('grid-compact')}
					/>
					<Grid2x2Icon
						size={30}
						className={`cursor-pointer rounded-sm px-2 py-1 w-full opacity-60 hover:opacity-100 ${
							mode === 'grid' ? 'bg-subtle brightness-150' : ''
						}`}
						onClick={() => setMode('grid')}
					/>
				</div>
			</PopoverContent>
		</Popover>
	)
}
