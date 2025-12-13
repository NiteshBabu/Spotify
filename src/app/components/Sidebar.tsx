function Sidebar() {
	return (
		<aside className=''>
			<div className='text-2xl font-bold text-spotify'>Spotify</div>
			<nav className='mt-6 flex flex-col gap-3'>
				<a href='/' className='text-gray-300'>
					Home
				</a>
				<a href='/search' className='text-gray-300'>
					Search
				</a>
			</nav>
		</aside>
	)
}

export default Sidebar
