import { clsx, type ClassValue } from 'clsx'
import { formatDuration, intervalToDuration } from 'date-fns'
import { twMerge } from 'tailwind-merge'

export function formatDurationHuman(ms: number, type = 'long') {
	const duration = intervalToDuration({ start: 0, end: ms })

	return type === 'long'
		? formatDuration(duration, {
				format: ['hours', 'minutes', 'seconds'],
				zero: false,
				delimiter: ' ',
		  })
		: `${duration.minutes}:${
				duration.seconds?.toString().padStart(2, '0') ?? '00'
		  }`
}

export function cn(...inputs: ClassValue[]) {
	return twMerge(clsx(inputs))
}
