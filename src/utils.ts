import { formatDuration, intervalToDuration } from 'date-fns'

export function formatDurationHuman(ms: number, type = 'long') {
	const duration = intervalToDuration({ start: 0, end: ms })

	return type === 'long'
		? formatDuration(duration, {
				format: ['hours', 'minutes', 'seconds'],
				zero: false,
				delimiter: ' ',
		  })
		: `${duration.minutes}:${duration.seconds?.toString().padStart(2, '0')}`
}
