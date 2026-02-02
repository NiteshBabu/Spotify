import { ContextMenuSeparator } from '@/components/ui/context-menu'
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from '@/components/ui/popover'
import { playlistsMutation } from '@/hooks/mutations'
import { PopoverClose } from '@radix-ui/react-popover'
import { BlendIcon, FileMusicIcon, FolderIcon } from 'lucide-react'
import { ReactNode } from 'react'
import { CreateFolderPopup } from './CreateFolderPopup'

export function CreatePlaylistPopup({ trigger }: { trigger: ReactNode }) {
	const createPlaylist = playlistsMutation.useCreatePlaylist()

	return (
		<Popover>
			<PopoverTrigger asChild>{trigger}</PopoverTrigger>
			<PopoverContent className='p-1 w-fit bg-elevated' align='start'>
				<div className='grid'>
					<PopoverClose asChild>
						<button
						onClick={() => createPlaylist.mutate()}
							className='cursor-pointer w-full hover:bg-elevated-secondary p-2 rounded-sm group'>
							<div className='flex gap-4 items-center'>
								<div className='w-13 h-13 bg-zinc-700 rounded-full grid place-content-center duration-300'>
									<FileMusicIcon
										size={25}
										className='group-hover:scale-110 group-hover:rotate-6 duration-200 group-hover:stroke-spotify'
									/>
								</div>
								<div className='flex flex-col justify-start text-left'>
									<p className='font-bold'>Playlist</p>
									<p className='text-xs opacity-60'>
										Create a playlist with songs or episodes
									</p>
								</div>
							</div>
						</button>
					</PopoverClose>

					<button
						disabled
					onClick={() => createPlaylist.mutate()}
						className='cursor-pointer w-full hover:bg-elevated-secondary p-2 rounded-sm group disabled:opacity-60'>
						<div className='flex gap-4 items-center'>
							<div className='w-13 h-13 bg-zinc-700 rounded-full grid place-content-center duration-300'>
								<BlendIcon
									size={25}
									className='group-hover:scale-110 group-hover:rotate-6 duration-200 group-hover:stroke-spotify'
								/>
							</div>
							<div className='flex flex-col justify-start text-left'>
								<p className='font-bold'>Blend <span className='text-xs'>(Coming soon)</span></p>
								<p className='text-xs opacity-60'>
									Combine your friend's tastes into playlist
								</p>
							</div>
						</div>
					</button>
					<ContextMenuSeparator />
					<CreateFolderPopup trigger={
						<button
							className='cursor-pointer w-full hover:bg-elevated-secondary p-2 rounded-sm group'>
							<div className='flex gap-4 items-center'>
								<div className='w-13 h-13 bg-zinc-700 rounded-full grid place-content-center duration-300'>
									<FolderIcon
										size={25}
										className='group-hover:scale-110 group-hover:rotate-6 duration-200 group-hover:stroke-spotify'
									/>
								</div>
								<div className='flex flex-col justify-start text-left'>
									<p className='font-bold'>Folder</p>
									<p className='text-xs opacity-60'>Organize your playlists</p>
								</div>
							</div>
						</button>
					} />
				</div>
			</PopoverContent>
		</Popover>
	)
}
