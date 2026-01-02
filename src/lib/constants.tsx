import { Grid2x2Icon, Grid3x3Icon, ListIcon, MenuIcon } from 'lucide-react'

export const LibraryModeIcons = {
	compact: <MenuIcon size={16} />,
	list: <ListIcon size={16} />,
	grid: <Grid2x2Icon size={16} />,
	'grid-compact': <Grid3x3Icon size={16} />,
}
export const LibraryOrderBy = {
	timestamp: 'Recents',
	name: 'Alphabetical',
}

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
