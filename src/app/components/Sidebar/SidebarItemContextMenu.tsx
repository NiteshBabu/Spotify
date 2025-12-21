import { Button } from '@/components/ui/button'
import {
	ContextMenu,
	ContextMenuContent,
	ContextMenuItem,
	ContextMenuTrigger
} from '@/components/ui/context-menu'
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from '@/components/ui/dialog'
import { IPlaylist } from '@/interfaces/playlists'
import { deletePlaylist } from '@/lib/user.action'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { MinusCircleIcon } from 'lucide-react'
import { ReactNode } from 'react'
import { toast } from 'sonner'

export function SidebarItemContextMenu({
	children,
	item,
}: {
	children: ReactNode
	item: { id: string; title: string }
}) {
	const queryClient = useQueryClient()
	const deletePlaylistMutation = useMutation({
		mutationFn: deletePlaylist,

		onMutate: async (id: string) => {
			await queryClient.cancelQueries({
				queryKey: ['spotify', 'playlists'],
			})

			const previous = queryClient.getQueryData<IPlaylist[]>([
				'spotify',
				'playlists',
			])

			queryClient.setQueryData<IPlaylist[]>(
				['spotify', 'playlists'],
				(old) => old?.filter((p) => p.id !== id) ?? []
			)

			return { previous }
		},

		onError: (_err, _id, context) => {
			toast.error('Something went wrong')
			queryClient.setQueryData(['spotify', 'playlists'], context?.previous)
		},

		onSettled: () => {
			toast.success('Playlist deleted successfully')
			queryClient.invalidateQueries({
				queryKey: ['spotify', 'playlists'],
			})
		},
	})

	return (
		<Dialog>
			<ContextMenu>
				<ContextMenuTrigger>{children}</ContextMenuTrigger>
				<ContextMenuContent className='w-52 bg-subtle'>
					<DialogTrigger asChild>
						<ContextMenuItem className='flex gap-4 hover:bg'>
							<MinusCircleIcon />
							Delete
						</ContextMenuItem>
					</DialogTrigger>
				</ContextMenuContent>
			</ContextMenu>
			<DialogContent className='bg-elevated'>
				<DialogHeader>
					<DialogTitle className='text-2xl '>
						Delete from Your Library?
					</DialogTitle>
					<DialogDescription className=''>
						This will delete <span className='font-bold'>{item.title}</span>{' '}
						from <span className='font-bold'>Your Library</span>
					</DialogDescription>
				</DialogHeader>
				<DialogFooter className='flex items-center gap-4'>
					<DialogClose asChild>
						<Button variant='ghost' className='hover:scale-105 font-bold'>
							Cancel
						</Button>
					</DialogClose>
					<Button
						onClick={() => deletePlaylistMutation.mutate(item.id)}
						className='rounded-full p-6 px-8 hover:scale-105 font-bold'
						variant='destructive'>
						Delete
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	)
}
