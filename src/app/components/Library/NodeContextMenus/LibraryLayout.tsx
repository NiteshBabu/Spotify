import { LibraryItemBase } from '@/lib/parseSpotifyItems'
import { useLibraryStore } from '@/store/library'
import Node from '../Nodes'

export default function LibraryLayout({ items }: { items: LibraryItemBase[] }) {
	const { mode } = useLibraryStore()

	if (['list', 'compact'].includes(mode)) return <ListLayout items={items} />
	if (['grid', 'grid-compact'].includes(mode))
		return <GridLayout items={items} />
}

const ListLayout = ({ items }: { items: LibraryItemBase[] }) => {
	return items.map((item, index) => <Node key={index} node={item} />)
}
const GridLayout = ({ items }: { items: LibraryItemBase[] }) => {
	return (
		<div className='grid grid-cols-3'>
			{items.map((item, index) => (
				<Node key={index} node={item} />
			))}
		</div>
	)
}
