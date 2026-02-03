'use client'

import { saveAlbum, unsaveAlbum } from '@/lib/dal/album.action'
import { useUser } from '@clerk/nextjs'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'

export function useSaveUnsaveAlbum(albumId: string, isSaved: boolean) {
	const queryClient = useQueryClient()
	const key = ['spotify', 'saved-albums']
	const { isSignedIn, isLoaded } = useUser()
	const router = useRouter()

	return useMutation({
		mutationFn: async () => {
			if (!isLoaded || !isSignedIn) {
				router.push(`/sign-in?after_sign_in_url=${window.location.href}`)
				throw new Error('Please log in first!')
			}
			return isSaved ? unsaveAlbum(albumId) : saveAlbum(albumId)
		},
		onMutate: async () => {
			await queryClient.cancelQueries({ queryKey: key })

			const previous = queryClient.getQueryData<string[]>(key) ?? []
			queryClient.setQueryData<string[]>(key, (old = []) =>
				isSaved ? old.filter((_id) => _id !== albumId) : [albumId, ...old]
			)

			return { previous }
		},
		onSuccess: () => {
			toast.success(isSaved ? 'Removed from Your Library' : 'Saved to Your Library', {
				id: albumId,
			})
		},
		onError: (err, _vars, context) => {
			if (context?.previous) {
				queryClient.setQueryData(key, context.previous)
			}
			toast.error(err.message, { id: albumId })
		},
		onSettled: () => {
			queryClient.invalidateQueries({ queryKey: key })
			queryClient.invalidateQueries({ queryKey: ['spotify', 'album', albumId] })
		},
	})
}
