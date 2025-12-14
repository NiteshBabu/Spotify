import { useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { useSearch } from './useSpotify'

export function useSearchDebounced(query: string) {
	const [debounced, setDebounced] = useState('')

	useEffect(() => {
		const id = setTimeout(() => setDebounced(query), 300)
		return () => clearTimeout(id)
	}, [query])

	return useQuery({
		queryKey: ['search', debounced],
		queryFn: async () => {
			if (!debounced) return null
			const res = useSearch(debounced)
			return res
		},
		enabled: !!debounced,
	})
}
