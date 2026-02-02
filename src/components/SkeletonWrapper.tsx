'use client'

import { ReactNode } from 'react'

export default function SkeletonWrapper({
	children,
	isFetching,
	className
}: {
	children: ReactNode
	isFetching: boolean
	className?: string
}) {
	if (!isFetching) return children

	return (
		<div className={`bg-spotify/10 animate-pulse rounded-sm ${className}`}>
			<div className='opacity-0 pointer-events-none'>{children}</div>
		</div>
	)
}
