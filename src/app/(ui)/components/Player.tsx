import { SpotifyButton } from '@/components/ui/SpotifyButtons'
import { playlistsQuery } from '@/hooks/queries'
import { useLayoutStore } from '@/store/layout.store'
import { useMusicPlayer } from '@/store/musicPlayer.store'
import { ChevronLeftIcon, PanelRightCloseIcon } from 'lucide-react'

export default function Player() {
	const { isPlayerCollapsed, collapsePlayer, expandPlayer } = useLayoutStore()
	const { music } = useMusicPlayer()
	console.log(music)
	const d = playlistsQuery.usePlaylistTracks
		return (
			<div className='relative h-full'>
				<button
					title='Expand Player'
					className={`${
						isPlayerCollapsed ? '' : 'hidden'
					} my-auto cursor-pointer opacity-60 hover:opacity-80 hover:scale-110 duration-300 absolute inset-0 z-10`}
					onClick={() => expandPlayer()}>
					<ChevronLeftIcon size={30} />
				</button>
				<div
					className={`h-full flex flex-col justify-between duration-300 ${
						isPlayerCollapsed
							? 'opacity-0 group-hover:opacity-50'
							: 'opacity-100'
					}`}>
					<button
						title='Minimise Player'
						className={`p-2 hover:opacity-80 duration-300 cursor-pointer ${
							isPlayerCollapsed ? 'opacity-0' : 'opacity-60 '
						}`}
						onClick={() => collapsePlayer()}>
						<PanelRightCloseIcon />
					</button>
					{music ? (
						<iframe
							className='h-90 w-[99%]'
							data-testid='embed-iframe'
							src={`https://open.spotify.com/embed/track/${music.id}`}
							frameBorder='0'
							allowFullScreen={true}
							allow='autoplay;clipboard-write; encrypted-media; fullscreen; picture-in-picture'
							loading='lazy'></iframe>
					) : (
						<div
							className={`my-auto p-2 text-center grid gap-4 w-full  ${
								isPlayerCollapsed ? 'opacity-0' : 'opacity-100 duration-500'
							}`}>
							<p>Nothing to show here, wanna search something?</p>

							<SpotifyButton
								buttonType='premium'
								className='w-fit mx-auto'
								onClick={() => {
									;(
										document.querySelector('#spotify-search') as HTMLElement
									)?.focus()
								}}>
								Search
							</SpotifyButton>
						</div>
					)}
				</div>
			</div>
		)
}
