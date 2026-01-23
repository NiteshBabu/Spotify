import Categories from './components/Categories'
import Featured from './components/Featured'
import Mood from './components/Mood'
import NewReleases from './components/NewReleases'
import RecentlyPlayed from './components/RecentlyPlayed'
import TopPlaylists from './components/TopPlaylists'
import YourPlaylists from './components/YourPlaylists'

const MOODS = [
	"party", "dance/electronic", "country", "chill", "workout", "study"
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

				MOODS.map(mood => <Mood mood={mood} />)
			}
			<Categories />
		</div>
	)
}
