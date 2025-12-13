import Categories from './components/Categories'
import Featured from './components/Featured'
import NewReleases from './components/NewReleases'

export default async function Home() {
	return (
		<div className='max-h-screen overflow-y-auto'>
			<div className='px-4 pb-32 overflow-x-auto space-y-10'>
				<Featured />
				<NewReleases />
				<Categories />
			</div>
		</div>
	)
}
