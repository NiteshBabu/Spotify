'use client'

import Categories from './components/Categories'
import Featured from './components/Featured'
import NewReleases from './components/NewReleases'
import YourPlaylists from './components/YourPlaylists'

export default function Home() {
	return (
		<div className='px-4 overflow-x-auto space-y-10'>
			<Featured />
			<YourPlaylists />
			<NewReleases />
			<Categories />
		</div>
	)
}
