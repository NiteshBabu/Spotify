import { getLikedPlaylist } from '@/lib/dal/playlist.action'
import Link from 'next/link'

export default async function Page({ searchParams }) {
	const { msg } = await searchParams
	console.log(msg)
	const likedPlaylist = await getLikedPlaylist()

	return (
		<div className='grid place-content-center h-full font-bold text-xl'>
			<p>
				If you're seeing this page, unfortunately the external api endpoint has
				reached its limit 🥲.
			</p>
			<p>But don't worry, you can still browse other sections.</p>
			<p>Try to browse your/public playlists or checkout one by searching!</p>

			{likedPlaylist.id ? (
				<Link
					href={`/playlists/${likedPlaylist.id}`}
					className='mt-10 underline w-fit mx-auto'>
					Checkout Your Liked Playlist
				</Link>
			) : (
				<Link href={`/`} className='mt-10 underline w-fit mx-auto'>
					Home
				</Link>
			)}
		</div>
	)
}
