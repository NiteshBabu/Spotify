import SkeletonWrapper from '@/components/SkeletonWrapper'
import { SpotifyButton } from '@/components/ui/SpotifyButtons'
import { artistsMutation } from '@/hooks/mutations'
import { IAlbum } from '@/interfaces/albums'
import { IArtist } from '@/interfaces/artist'
import { IPlaylist } from '@/interfaces/playlists'
import { IEntityType } from '@/interfaces/spotify'
import { ITrack } from '@/interfaces/track'
import { getFollowedArtists } from '@/lib/dal/artist.action'
import { parseSpotifyItem } from '@/lib/parseSpotifyItems'
import { spotifyClientFetch } from '@/lib/spotify.client'
import { cn } from '@/lib/utils'
import { useMusicPlayer } from '@/store/musicPlayer.store'
import { useSearchHistory } from '@/store/searchHistory.store'
import { useQuery } from '@tanstack/react-query'
import { PlayIcon } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useMemo } from 'react'

function TopResult({
	data,
	query,
}: {
	data: {
		artists?: { items: IArtist[] }
		albums?: { items: IAlbum[] }
		tracks?: { items: ITrack[] }
	}
	query: string
}) {
	const { push: pushSearchHistory } = useSearchHistory()
	const { setMusicId } = useMusicPlayer()
	const router = useRouter()

	const artistIds = useMemo(
		() => [
			...new Set(
				data?.tracks?.items?.flatMap((t) => t.artists.map((a) => a.id)) ?? []
			),
		],
		[data]
	)
	const { data: artistDetails, isFetching } = useQuery<IAlbum | ITrack>({
		queryFn: () =>
			spotifyClientFetch(
				`/artists?ids=${encodeURIComponent(artistIds.slice(0, 5).join(','))}`
			),
		queryKey: ['artist-details', artistIds],
		enabled: artistIds.length > 0,
	})

	const artistMap = useMemo(() => {
		return new Map(artistDetails?.artists?.map((a) => [a.id, a]) ?? [])
	}, [artistDetails])

	const top = useMemo(
		() => getTopResult(data, query, artistMap),
		[data, query, artistMap]
	)

	const { data: followedArtists } = useQuery({
		queryFn: getFollowedArtists,
		queryKey: ['spotify', 'followed-artists'],
		select: (d) => d.map((item) => item.artistId),
	})
	const isFollowing = !!(top?.id && followedArtists?.includes(top.id))

	const followUnfollowToggle = artistsMutation.useFollowUnfollowToggle(top?.id)

	return (
		top && (
			<>
				<h2 className='text-2xl font-bold mb-3'>Top result</h2>
				<SkeletonWrapper isFetching={isFetching}>
					<div
						className='bg-player p-5 rounded-lg hover:bg-subtle cursor-pointer duration-300 group relative'
						onClick={(e) => {
							if ((e.target as HTMLElement).closest('a, button')) return
							top.href && router.push(top.href)
							pushSearchHistory(top)
						}}>
						<div className='flex justify-between items-start gap-3'>
							<img
								className={cn(
									'w-35 h-35 rounded mb-3',
									top.type === 'artist' && 'rounded-full'
								)}
								src={top?.image}
							/>
							{top.type === 'artist' && followUnfollowToggle && (
								<div className='flex'>
									<SpotifyButton
										className={cn(isFollowing && 'bg-spotify')}
										buttonType='outline'
										onClick={(e) => {
											e.preventDefault()
											followUnfollowToggle.mutate(
												isFollowing ? 'unfollow' : 'follow'
											)
										}}
										disabled={followUnfollowToggle.isPending}>
										{isFollowing ? 'Following' : 'Follow'}
									</SpotifyButton>
								</div>
							)}
						</div>
						<div className='grid'>
							<p className='text-3xl font-bold text-white'>{top.title}</p>
							<div className='flex text-gray-400 items-center gap-1 font-semibold'>
								<p className='capitalize'>
									{top.type === 'track' ? 'song' : top.type}
								</p>
								{'•'}
								<p className='text-white'>
									{top.subtitles.map((item, index) =>
										item.href ? (
											<Link
												className='after:content-[","] last:after:content-[""] hover:underline'
												href={item.href}
												key={index}>
												{item.text}
											</Link>
										) : (
											<span
												className='after:content-[","] last:after:content-[""]'
												key={index}>
												{item.text}
											</span>
										)
									)}
								</p>
							</div>
						</div>
						{top.type === 'track' && (
							<div className='opacity-0 group-hover:opacity-100 transition  translate-y-1 group-hover:translate-y-0 duration-300 absolute right-5 bottom-5'>
								<button
									className='bg-spotify hover:scale-105 cursor-pointer w-12 h-12 rounded-full duration-200 shadow-xl flex items-center justify-center'
									onClick={() => setMusicId(top.id)}>
									<PlayIcon fill='#000' stroke='none' />
								</button>
							</div>
						)}
					</div>
				</SkeletonWrapper>
			</>
		)
	)
}

export default TopResult

// this function is using custom scoring to score the spotify result items
function scoreItem(
	item: any,
	type: IEntityType,
	query: string,
	artistMap: any
) {
	if (!item) return 0

	const name = item.name.toLowerCase()
	const q = query.toLowerCase()
	let score = 0

	// 1. Exact match bonus
	if (name === q) score += 100
	// 2. Prefix match bonus
	else if (name.startsWith(q)) score += 60
	// 3. Substring match bonus
	else if (name.includes(q)) score += 30

	// 4. Popularity
	if (item.popularity) score += item.popularity

	// 5. Type priority (Proirity to tracks)
	const typeBoost = {
		track: 50,
		artist: 30,
		album: 20,
		playlist: 10,
	}

	score += typeBoost[type as keyof typeof typeBoost]

	if (type === 'track' || type === 'album') {
		const mainArtistId = item.artists?.[0]?.id
		if (mainArtistId && artistMap.has(mainArtistId)) {
			const followers = artistMap.get(mainArtistId).followers.total
			score += Math.min(50, Math.log10(followers) * 20) // normalise the followers
		}
	}

	if (type === 'artist') {
		const followers = item.followers?.total || 0
		score += Math.min(50, Math.log10(followers) * 20)
	}

	return score
}

//
function getTopResult(data: any, query: string, artistsMap: any) {
	if (!data || !query) return null

	let candidates: any[] = []

	data.artists?.items?.forEach(async (a: IArtist) =>
		candidates.push({
			type: 'artist',
			score: scoreItem(a, 'artist', query, artistsMap),
			item: a,
		})
	)

	data.tracks?.items?.forEach(async (t: ITrack) =>
		candidates.push({
			type: 'track',
			score: scoreItem(t, 'track', query, artistsMap),
			item: t,
		})
	)

	data.albums?.items?.forEach(async (a: IAlbum) =>
		candidates.push({
			type: 'album',
			score: scoreItem(a, 'album', query, artistsMap),
			item: a,
		})
	)

	data.playlists?.items?.forEach(async (p: IPlaylist) =>
		candidates.push({
			type: 'playlist',
			score: scoreItem(p, 'playlist', query, artistsMap),
			item: p,
		})
	)

	// Sort descending by score
	candidates.sort((a, b) => b.score - a.score)
	return parseSpotifyItem(candidates[0].item) || null
}
