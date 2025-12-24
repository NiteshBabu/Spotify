import { cn } from '@/lib/utils'
import { PlayIcon } from 'lucide-react'

export type SpotifyButtonType =
	| 'play'
	| 'premium'
	| 'clear'
	| 'pill'
	| 'square'
	| 'outline'

export function SpotifyButton({
	type,
	onClick,
	className,
	children,
	...props
}: { type: SpotifyButtonType } & React.ComponentProps<'button'>) {
	let base =
		'transition font-medium select-none whitespace-nowrap cursor-pointer hover:scale-105 duration-300 disabled:opacity-50'

	const styles = {
		premium:
			'px-5 py-1.5 rounded-full bg-white text-black text-sm hover:scale-[1.03] active:scale-[0.97] shadow-sm hover:shadow-md',

		clear: 'text-xs text-secondary] hover:text-primary] hover:underline',

		pill: 'px-3 py-1.5 rounded-full bg-[#2a2a2a] text-primary] text-sm hover:bg-[#3a3a3a]',

		square:
			'px-3 py-2 rounded-md bg-[#1b1b1b] text-sm text-primary] hover:bg-[#242424]',

		outline:
			'px-4 py-1.5 rounded-full text-sm border-1 border-transparent outline text-white hover:scale-105 hover:border-white transition-all',
	}

	if (type === 'play')
		return (
			<button className='bg-spotify hover:scale-105 hover:brightness-125 cursor-pointer w-12 h-12 rounded-full duration-200 shadow-xl flex items-center justify-center'>
				<PlayIcon fill='#000' stroke='none' />
			</button>
		)
	return (
		<button
			onClick={onClick}
			className={cn(base, styles[type], className)}
			{...props}>
			{children}
		</button>
	)
}
