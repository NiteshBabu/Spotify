import { IPlaylist } from '@/interfaces/playlists'
import {
	createPlaylist,
	deletePlaylist,
	followPlaylist,
} from '@/lib/dal/playlist.action'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { usePathname, useRouter } from 'next/navigation'
import { toast } from 'sonner'

// trying sonner promises
export function useCreatePlaylist() {
	const queryClient = useQueryClient()
	const router = useRouter()
	return () => {
		toast.promise(createPlaylist, {
			loading: 'Creating playlist...',
			success: (res) => {
				if (!res.id) {
					throw new Error('something went wrong')
				}

				router.push(`/playlists/${res.id}`)

				queryClient.setQueryData(['spotify', 'playlists'], (old: [] = []) => [
					res,
					...(old ?? []),
				])
				return `${res.name} Playlist created.`
			},
			error: 'Something went wrong.',
		})
	}
}
export function useDeletePlaylist() {
	const pathname = usePathname()
	const queryClient = useQueryClient()
	const router = useRouter()

	const { mutate } = useMutation({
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

			return { previous, id }
		},
		onSuccess: (_data, _vars, context) => {
			toast.success('Playlist deleted successfully')
			if (pathname === `/playlists/${context?.id}`) {
				router.replace('/')
			}
		},
		onError: (_err, _vars, context) => {
			toast.error(_err.message)
			queryClient.setQueryData(['spotify', 'playlists'], context?.previous)
		},
	})

	return mutate
}

export function useFollowUnfollowPlaylist(playlist: IPlaylist) {
	const queryClient = useQueryClient()
	const router = useRouter()
	return () => {
		toast.promise(() => followPlaylist(playlist), {
			loading: 'Following playlist...',
			success: (res) => {
				if (!res.id) {
					throw new Error('something went wrong')
				}

				router.push(`/playlists/${res.id}`)

				queryClient.setQueryData(['spotify', 'playlists'], (old: [] = []) => [
					res,
					...(old ?? []),
				])
				return `${res.name} Playlist followed.`
			},
			error: 'Something went wrong.',
		})
	}
}
