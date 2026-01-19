import { cn } from '@/lib/utils'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { Loader2, PlayIcon } from 'lucide-react'
import * as React from 'react'

const spotifyButtonStyles = cva(
	'inline-flex items-center w-fit justify-center gap-2 whitespace-nowrap font-medium select-none transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 disabled:pointer-events-none disabled:opacity-50 cursor-pointer',
	{
		variants: {
			buttonType: {
				play: 'bg-spotify w-12 h-12 rounded-full shadow-[0_8px_8px_rgba(0,0,0,.3)] hover:brightness-105 hover:scale-105',

				premium:
					'px-5 py-1.5 rounded-full bg-white text-black text-sm shadow-sm hover:shadow-md',

				clear: 'text-xs text-secondary hover:text-primary hover:underline',

				pill: 'px-3 py-1.5 rounded-full text-primary text-sm hover:brightness-120 hover:scale-103 focus-visible:ring-3 focus-visible:ring-white',

				square:
					'px-3 py-2 rounded-md bg-subtle text-sm text-primary hover:brightness-120 hover:scale-105',

				outline:
					'px-4 py-1.5 rounded-full text-sm outline-1 outline-white text-white hover:outline-2 hover:scale-105',
			},
			size: {
				sm: 'text-xs',
				md: 'text-sm',
				lg: 'text-base',
			},
		},
		defaultVariants: {
			size: 'md',
		},
	}
)

type SpotifyButtonProps = React.ComponentProps<'button'> &
	VariantProps<typeof spotifyButtonStyles> & {
		asChild?: boolean
		isLoading?: boolean
		leftIcon?: React.ReactNode
		rightIcon?: React.ReactNode
	}

export function SpotifyButton({
	asChild = false,
	buttonType,
	size,
	className,
	isLoading,
	leftIcon,
	rightIcon,
	children,
	disabled,
	...props
}: SpotifyButtonProps) {
	const Comp = asChild ? Slot : 'button'

	return (
		<Comp
			className={cn(spotifyButtonStyles({ buttonType, size }), className)}
			disabled={disabled || isLoading}
			title={buttonType === 'play' ? 'Play' : props.title}
			{...props}>
			{isLoading ? (
				<Loader2 className='h-4 w-4 animate-spin' />
			) : buttonType === 'play' ? (
				<PlayIcon fill='#000' stroke='none' />
			) : (
				<>
					{leftIcon}
					{children}
					{rightIcon}
				</>
			)}
		</Comp>
	)
}
