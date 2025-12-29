import { cn } from '@/lib/utils'
import { SVGProps } from 'react'

export function Icon({
	size = 20,
	className,
	...props
}: SVGProps<SVGSVGElement> & { size?: number }) {
	return (
		<svg
			width={size}
			height={size}
			className={cn('shrink-0', className)}
			{...props}
		/>
	)
}
