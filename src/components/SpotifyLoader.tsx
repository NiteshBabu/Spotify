import { cn } from '@/lib/utils'

export function SpotifyLoader({ className }: { className?: string }) {
	return (
		<div className='flex gap-1'>
			<span
				className={cn(
					'w-2 h-6 bg-spotify rounded-md origin-bottom animate-bounce [animation-delay:-0.3s]',
					className
				)}
			/>
			<span
				className={cn(
					'w-2 h-6 bg-spotify rounded-md origin-bottom animate-bounce [animation-delay:-0.15s]',
					className
				)}
			/>
			<span
				className={cn(
					'w-2 h-6 bg-spotify rounded-md origin-bottom animate-bounce',
					className
				)}
			/>
			<span
				className={cn(
					'w-2 h-6 bg-spotify rounded-md origin-bottom animate-bounce [animation-delay:-0.15s]',
					className
				)}
			/>
			<span
				className={cn(
					'w-2 h-6 bg-spotify rounded-md origin-bottom animate-bounce [animation-delay:-0.3s]',
					className
				)}
			/>
		</div>
	)
}
