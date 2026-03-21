import { SpotifyButton } from '@/components/ui/SpotifyButtons'
import { artistsMutation } from '@/hooks/mutations'
import { IAlbum } from '@/interfaces/albums'
import { IArtist } from '@/interfaces/artist'
import { ITrack } from '@/interfaces/track'
import { getFollowedArtists } from '@/lib/dal/artist.action'
import { parseSpotifyItem } from '@/lib/parseSpotifyItems'
import { cn } from '@/lib/utils'
import { useMusicPlayer } from '@/store/musicPlayer.store'
import { useSearchHistory } from '@/store/searchHistory.store'
import { useQuery } from '@tanstack/react-query'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useMemo } from 'react'

function TopResultSimple({
	data,
	query,
}: {
	data: {
		artists?: { items: IArtist[] }
		albums?: { items: IAlbum[] }
		tracks?: { items: ITrack[] }
		topResult?: {
			type: string
			track?: ITrack
			artist?: IArtist
			album?: IAlbum
		} | null
	}
	query: string
}) {
	const { push: pushSearchHistory } = useSearchHistory()
	const { setMusic } = useMusicPlayer()
	const router = useRouter()

	const top = useMemo(() => {
		if (!data?.topResult) return null
		
		const { type, track, artist, album } = data.topResult
		const item = track || artist || album
		
		return item ? parseSpotifyItem(item) : null
	}, [data?.topResult])

	const { data: followedArtists } = useQuery({
		queryFn: getFollowedArtists,
		queryKey: ['spotify', 'followed-artists'],
		select: (d) => d.map((item) => item.artistId),
	})
	const isFollowing = !!(top?.id && followedArtists?.includes(top.id))

	const followUnfollowToggle = artistsMutation.useFollowUnfollowToggle(top?.id || '')

	return (
		top && (
			<>
				<h2 className='text-2xl font-bold mb-3'>Top result</h2>
				<div
					className='bg-player p-5 rounded-lg hover:bg-subtle cursor-pointer duration-300 group relative'
					onClick={(e) => {
						if ((e.target as HTMLElement).closest('a, button')) return
						pushSearchHistory(top)
						top.href && router.push(top.href)
					}}>
					<div className='flex justify-between items-start gap-3'>
						<img
							className={cn(
								'w-35 h-35 rounded-sm mb-3',
								top.type === 'artist' && 'rounded-full'
							)}
							src={top?.image}
							referrerPolicy='no-referrer'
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
						<Link
							href={top.href || '#'}
							className='text-3xl font-bold text-white line-clamp-1 hover:underline'>
							{top.title}
						</Link>
						<div className='flex flex-wrap text-gray-400 items-center gap-1 font-semibold'>
							<p className='capitalize text-sm'>
								{top.type === 'track' ? 'song' : top.type}
							</p>
							{'•'}
							<div className=''>
								{top.subtitles?.map((item, index) =>
									item.href ? (
										<Link
											className='after:content-[","] last:after:content-[""] hover:underline text-white'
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
							</div>
						</div>
					</div>
					{top.type === 'track' && (
						<div className='md:opacity-0 group-hover:opacity-100 transition translate-y-1 group-hover:translate-y-0 duration-300 absolute right-5 bottom-5'>
							<SpotifyButton
								buttonType='play'
								title={`Play ${top.title}`}
								onClick={() => setMusic(top)}
							/>
						</div>
					)}
				</div>
			</>
		)
	)
}

export default TopResultSimple
