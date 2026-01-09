import { LibraryItemBase } from '@/lib/parseSpotifyItems'
import { cn } from '@/lib/utils'
import { useLayoutStore } from '@/store/layout.store'
import { useLibraryStore } from '@/store/library.store'
import { useUser } from '@clerk/nextjs'
import { useLibraryData } from '../hooks/useLibraryData'
import Node from './Nodes'

export default function LibraryLayout() {
	const items = useLibraryData()
	const { mode } = useLibraryStore()
	const { isSignedIn } = useUser()

	if (!isSignedIn) return null

	if (['list', 'compact'].includes(mode)) return <ListLayout items={items} />
	if (['grid', 'grid-compact'].includes(mode))
		return <GridLayout items={items} />
}

const ListLayout = ({ items }: { items: LibraryItemBase[] }) => {
	return items.map((item, index) => <Node key={index} node={item} />)
}
const GridLayout = ({ items }: { items: LibraryItemBase[] }) => {
	const { libraryMode } = useLayoutStore()
	return (
		<div
			className={cn(
				'grid',
				libraryMode === 'expanded'
					? 'grid-cols-[repeat(auto-fit,minmax(160px,1fr))]'
					: 'grid-cols-[repeat(auto-fit,minmax(100px,1fr))]'
			)}>
			{items.map((item, index) => (
				<Node key={index} node={item} />
			))}
		</div>
	)
}
