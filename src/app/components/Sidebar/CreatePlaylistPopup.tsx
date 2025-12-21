import { ContextMenuSeparator } from '@/components/ui/context-menu'
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from '@/components/ui/popover'
import { createPlaylist } from '@/lib/user.action'
import { PopoverClose } from '@radix-ui/react-popover'
import { useQueryClient } from '@tanstack/react-query'
import { BlendIcon, FileMusicIcon, FolderIcon } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { ReactNode } from 'react'
import { toast } from 'sonner'

export function CreatePlaylistPopup({ trigger }: { trigger: ReactNode }) {
	const queryClient = useQueryClient()
	const router = useRouter()

	const handleCreatePlaylist = async () => {
		toast.promise(createPlaylist, {
			loading: 'Creating playlist...',
			success: (res) => {
				if (!res.id) {
					throw new Error('something went wrong')
				}

				router.push(`/playlists/${res.id}`)

				queryClient.setQueryData(['spotify', 'playlists'], (old = []) => [
					res,
					...(old ?? []),
				])
				return `${res.name} Playlist created.`
			},
			error: 'Something went wrong.',
		})

		// TODO:Toast Success
	}
	return (
		<Popover>
			<PopoverTrigger asChild>{trigger}</PopoverTrigger>
			<PopoverContent className='p-1 w-fit bg-elevated' align='start'>
				<div className='grid'>
					{/* <form action={handleCreatePlaylist} className='grid gap-3'>
						<Label htmlFor='name'>Playlist Name</Label>
						<Input id='name' name='name' className='' />
					</form> */}
					<PopoverClose asChild>
						<button
							onClick={handleCreatePlaylist}
							className='cursor-pointer w-full hover:bg-elevated-secondary p-2 rounded-md group'>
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
						onClick={handleCreatePlaylist}
						className='cursor-pointer w-full hover:bg-elevated-secondary p-2 rounded-md group'>
						<div className='flex gap-4 items-center'>
							<div className='w-13 h-13 bg-zinc-700 rounded-full grid place-content-center duration-300'>
								<BlendIcon
									size={25}
									className='group-hover:scale-110 group-hover:rotate-6 duration-200 group-hover:stroke-spotify'
								/>
							</div>
							<div className='flex flex-col justify-start text-left'>
								<p className='font-bold'>Blend</p>
								<p className='text-xs opacity-60'>
									Combine your friend's tastes into playlist
								</p>
							</div>
						</div>
					</button>
					<ContextMenuSeparator />
					<button
						disabled
						onClick={handleCreatePlaylist}
						className='cursor-pointer w-full hover:bg-elevated-secondary p-2 rounded-md group'>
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
				</div>
			</PopoverContent>
		</Popover>
	)
}
