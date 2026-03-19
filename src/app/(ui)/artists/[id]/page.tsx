import BrowseCard from '@/components/BrowseCard'
import HorizontalScroller from '@/components/HorizontalScroller'
import { SpotifyLoader } from '@/components/SpotifyLoader'
import TracklistTable from '@/components/TracklistTable'
import { IAlbum } from '@/interfaces/albums'
import { IArtist } from '@/interfaces/artist'
import { IPagination } from '@/interfaces/pagination'
import { IPlaylist } from '@/interfaces/playlists'
import { ITrack } from '@/interfaces/track'
import { getFollowedArtists } from '@/lib/dal/artist.action'
import { LibraryTrackItem, parseSpotifyItem } from '@/lib/parseSpotifyItems'
import { spotifyExternalFetch, spotifyFetch } from '@/lib/spotify.server'
import { EllipsisIcon } from 'lucide-react'
import Link from 'next/link'
import { Suspense } from 'react'
import ArtistNodeContextMenu from '../../components/Library/components/NodeContextMenus/ArtistNodeContextMenu'
import { ArtistFollowUnfollow } from './components/ArtistFollowUnfollow'

export interface IArtistExternal extends IArtist {
	imageContent: { gallery: { items: { sources: { url: string }[] }[] } }
	profile: {
		biography: { text: string }
		externalLinks: { items: { url: string; name: string }[] }
	}
	stats: {
		monthlyListeners: string
		topCities: {
			items: {
				city: string
				numberOfListeners: string
			}[]
		}
		worldRank: string
	}
}

export default async function Page({ params }: { params: { id: string } }) {
	const { id } = await params

	const [artist, topTracks, followedArtists] = await Promise.all([
		spotifyFetch<IArtist & IArtistExternal>(`/artists/${id}`),
		spotifyFetch<{ tracks: ITrack[] }>(`/artists/${id}/top-tracks`),
		getFollowedArtists().catch(() => []),
	])

	const isFollowing = followedArtists.some((item) => item.artistId === id)

	return (
		<>
			<div className='relative w-full overflow-hidden h-[30rem] @container'>
				<div
					className='absolute inset-0 bg-cover bg-center brightness-60'
					style={{
						backgroundImage: `url(${artist?.images[0].url})`,
					}}></div>
				<div className='absolute bottom-0 left-0 right-0 h-50 bg-linear-to-b from-transparent to-background'></div>

				<section className='relative z-10 h-full flex px-5 py-10 gap-5 items-end'>
					<img
						src={artist?.images?.[0]?.url}
						alt={artist?.name}
						className='w-60 h-60 object-cover rounded-full shadow-2xl shrink-0'
					/>

					<div className='flex flex-col gap-4'>
						<h1 className='text-7xl @7xl:text-8xl font-bold tracking-tight font-secondary'>
							{artist?.name}
						</h1>
						<p className='text-neutral-300 mt-4'>
							<span className='font-bold'>
								{artist?.followers.total.toLocaleString()}
							</span>{' '}
							followers{' '}
							{artist?.genres?.length! > 0 && (
								<> • {artist?.genres?.join(', ')}</>
							)}
						</p>
						<div className='flex gap-4 items-center'>
							<ArtistFollowUnfollow artist={artist} initialIsFollowing={isFollowing} />
							<ArtistNodeContextMenu item={artist} dropdown>
								<EllipsisIcon size={30} />
							</ArtistNodeContextMenu>
						</div>
					</div>
				</section>
			</div>
			<section className='relative p-8'>
				<div
					className='absolute inset-0 bg-cover bg-top brightness-[.4] blur-[159px] z-0 h-[10rem]'
					style={{
						backgroundImage: `url(${artist?.images[0].url})`,
					}}></div>
				<div className='z-10 relative'>
					<h2 className='text-2xl font-bold mb-4'>Popular</h2>

					<TracklistTable
						tracks={
							topTracks?.tracks as (ITrack &
								LibraryTrackItem & { type: 'track' })[]
						}
					/>
				</div>
			</section>
			<Suspense
				fallback={
					<div className='grid place-content-center h-full'>
						<SpotifyLoader />
					</div>
				}>
				<ArtistPage id={id} />
			</Suspense>
		</>
	)
}

export async function ArtistPage({ id }: { id: string }) {
	// Fetch artist and albums data
	const [artist, albums] = await Promise.all([
		spotifyFetch<IArtist>(`/artists/${id}`),
		spotifyFetch<IPagination<IAlbum>>(`/artists/${id}/albums`),
	])
	
	// Try to fetch extras (artist_overview) but don't fail if not available
	let extras = null
	try {
		extras = await spotifyExternalFetch(`artist_overview?id=${id}`)
	} catch (error) {
		console.log('Artist overview not available:', error)
	}

	return (
		<>
			<section className='px-8 mt-12'>
				<h2 className='text-2xl font-bold mb-4'>Discography</h2>
				<HorizontalScroller>
					{albums?.items.map((album: IAlbum) => (
						<BrowseCard
							key={album.id}
							item={{
								...parseSpotifyItem(album)!,
								subtitles: [{ text: album.release_date.split('-')[0] }],
							}}
						/>
					))}
				</HorizontalScroller>
			</section>

			{/* {artist && (
				<section className='px-8 mt-12 mb-16'>
					<Dialog>
						<DialogTrigger>
							<ArtistOverviewPanel artist={artist} />
						</DialogTrigger>
						<ArtistAboutModalContent artist={artist} />
					</Dialog>
				</section>
			)} */}

			{extras && (
				<>
					<section className='px-8 mt-12'>
						<h2 className='text-2xl font-bold mb-4'>
							Featuring {artist?.name}
						</h2>
						<HorizontalScroller>
							{extras.data.artist.relatedContent.featuring?.items.map(
								(
									playlist: IPlaylist & {
										images: { items: { sources: { url: string }[] }[] }
									},
								) => (
									<BrowseCard
										key={playlist.id}
										item={{
											...parseSpotifyItem({
												...playlist,
												type: 'playlist',
												trackCount: 0,
												image: playlist.images.items?.[0].sources[0].url,
											})!,
											subtitles: [
												{ text: playlist.description || 'By Spotify' },
											],
										}}
									/>
								),
							)}
						</HorizontalScroller>
					</section>

					<section className='px-8 mt-12'>
						<h2 className='text-2xl font-bold mb-4'>Discovered on</h2>
						<HorizontalScroller>
							{extras.data.artist.relatedContent.discoveredOn?.items.map(
								(
									playlist: IPlaylist & {
										images: { items: { sources: { url: string }[] }[] }
									},
								) => (
									<BrowseCard
										key={playlist.id}
										item={{
											...parseSpotifyItem({
												...playlist,
												type: 'playlist',
												trackCount: 0,
												image: playlist.images.items?.[0]?.sources?.[0].url,
											})!,
											subtitles: [
												{ text: playlist.description || 'By Spotify' },
											],
										}}
									/>
								),
							)}
						</HorizontalScroller>
					</section>

					<section className='px-8 mt-12'>
						<h2 className='text-2xl font-bold mb-4'>Fans also like</h2>
						<HorizontalScroller>
							{extras.data.artist.relatedContent.relatedArtists.items.map(
								(artist: any) => (
									<Link
										href={`/artists/${artist.id}`}
										className='cursor-pointer'
										key={artist.id}>
										<div className='grid gap-1 hover:bg-elevated rounded-sm p-2 place-content-center'>
											<img
												src={artist.visuals?.avatarImage.sources?.[0]?.url}
												className='w-44 h-44 rounded-full'
											/>
											<p className='font-semibold'>{artist.profile.name}</p>
											<p className='text-sm font-semibold opacity-60'>Artist</p>
										</div>
									</Link>
								),
							)}
						</HorizontalScroller>
					</section>

					{/* <section className='px-8 mt-12 mb-16'>
						<h2 className='text-2xl font-bold mb-4'>Gallery</h2>
						<ArtistGallery
							images={
								extras.data.artist.visuals.gallery.items.map(
									(item) => item.sources?.[0] as any,
								) || []
							}
						/>
					</section> */}
				</>
			)}
		</>
	)
}

// export function ArtistGallery({ images }: { images: any[] }) {
// 	const [open, setOpen] = useState(false)
// 	const [active, setActive] = useState(0)

// 	function openModal(i: number) {
// 		setActive(i)
// 		setOpen(true)
// 	}

// 	return (
// 		<>
// 			<HorizontalScroller>
// 				{images.map((img, indx) => (
// 					<div
// 						key={indx}
// 						className='relative w-full aspect-square cursor-pointer group px-2'
// 						onClick={() => openModal(indx)}>
// 						<img
// 							src={img.url}
// 							alt="Singer's Image"
// 							className='object-cover group-hover:opacity-80 transition fill w-full aspect-square rounded-md'
// 						/>
// 					</div>
// 				))}
// 			</HorizontalScroller>

// 			{open && (
// 				<div
// 					className='fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center'
// 					onClick={() => setOpen(false)}>
// 					<div className='relative'>
// 						<img
// 							src={images[active].url}
// 							alt='Singer'
// 							className='object-contain m-auto'
// 						/>
// 					</div>

// 					<button
// 						onClick={(e) => {
// 							e.stopPropagation()
// 							setActive((active - 1 + images.length) % images.length)
// 						}}
// 						className='group absolute left-10 text-4xl text-white hover:scale-110 duration-300 bg-elevated rounded-full p-2 cursor-pointer'>
// 						<ArrowLeftIcon className='group-hover:stroke-spotify' />
// 					</button>

// 					<button
// 						onClick={(e) => {
// 							e.stopPropagation()
// 							setActive((active + 1) % images.length)
// 						}}
// 						className='group absolute right-10 text-4xl text-white hover:scale-110 duration-300 bg-elevated rounded-full p-2 cursor-pointer'>
// 						<ArrowRightIcon className='group-hover:stroke-spotify' />
// 					</button>
// 				</div>
// 			)}
// 		</>
// 	)
// }
