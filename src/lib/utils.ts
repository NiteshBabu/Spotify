import { IEntityType } from '@/interfaces/spotify'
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
		: `${duration.minutes ?? '0'}:${
				duration.seconds?.toString().padStart(2, '0') ?? '00'
		  }`
}

export function cn(...inputs: ClassValue[]) {
	return twMerge(clsx(inputs))
}

export function spotifyPlays(track: { id: string; popularity: number }) {
	return Math.floor(
		Math.pow(track.popularity ?? (Math.random() * 10) / 100, 2) * 100_000_000
	).toLocaleString()
}

export const sortTimeByType: Record<Exclude<IEntityType, 'category'>, (i: any) => Date | undefined> =
	{
		playlist: (i) => i.createdAt,
		folder: (i) => i.createdAt,
		track: (i) => i.likedAt,
		artist: (i) => i.followedAt,
		album: (i) => i.createdAt,
	}
