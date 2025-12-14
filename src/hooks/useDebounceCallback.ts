import { useCallback, useRef } from 'react'

export function useDebouncedCallback<T extends any[]>(
	callback: (...args: T) => void,
	delay: number
) {
	const timeoutRef = useRef<NodeJS.Timeout | null>(null)

	const debouncedFn = useCallback(
		(...args: T) => {
			if (timeoutRef.current) clearTimeout(timeoutRef.current)

			timeoutRef.current = setTimeout(() => {
				callback(...args)
			}, delay)
		},
		[callback, delay]
	)

	return debouncedFn
}
