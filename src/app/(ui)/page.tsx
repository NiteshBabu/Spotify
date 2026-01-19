import Categories from './components/Categories'
import Featured from './components/Featured'
import NewReleases from './components/NewReleases'
import RecentlyPlayed from './components/RecentlyPlayed'
import YourPlaylists from './components/YourPlaylists'

export default async function Home() {
	return (
		<div className='space-y-10 p-5 pt-8'>
			<Featured />
			<RecentlyPlayed />
			<YourPlaylists />
			<NewReleases />
			<Categories />
		</div>
	)
}
