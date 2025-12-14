import Link from 'next/link'

function Sidebar() {
	return (
		<aside className=''>
			<div className='text-2xl font-bold text-spotify'>Spotify</div>
			<nav className='mt-6 flex flex-col gap-3'>
				<Link href='/' className='text-gray-300'>
					Home
				</Link>
				<Link href='/search' className='text-gray-300'>
					Search
				</Link>
			</nav>
		</aside>
	)
}

export default Sidebar
