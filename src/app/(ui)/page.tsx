import Categories from './components/Categories'
import Featured from './components/Featured'
import Genre from './components/Genre'
import NewReleases from './components/NewReleases'
import RecentlyPlayed from './components/RecentlyPlayed'
import TopPlaylists from './components/TopPlaylists'
import YourPlaylists from './components/YourPlaylists'

const GENRES = [
	"party", "dance/electronic", "chill", "workout", "study", "pop"
]

export default async function Home() {
	return (
		<div className='space-y-10 p-5 pt-8'>
			<Featured />
			{/* <ListenMore /> */}
			<TopPlaylists />
			<RecentlyPlayed />
			<YourPlaylists />
			<NewReleases />
			{

				GENRES.map(genre => <Genre key={genre} genre={genre} />)
			}
			<Categories />
		</div>
	)
}
