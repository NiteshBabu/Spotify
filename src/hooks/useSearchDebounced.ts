import { useEffect, useState } from 'react'
import { useSearch } from './queries/others'

export function useSearchDebounced(query: string) {
	const [debounced, setDebounced] = useState('')

	useEffect(() => {
		const id = setTimeout(() => setDebounced(query), 300)
		return () => clearTimeout(id)
	}, [query])

	return useSearch(debounced)
}
