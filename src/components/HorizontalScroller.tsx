'use client'

import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react'
import { ReactNode, useEffect, useRef, useState } from 'react'

const safeList = ["md:auto-cols-[200px]"]

export default function HorizontalScroller({
	cardWidth = 200,
	scrollCount = 3,
	children,
}: {
	cardWidth?: number
	scrollCount?: number
	children: ReactNode
}) {
	const ref = useRef<HTMLDivElement>(null)
	const [scrollStart, setScrollStart] = useState(true)
	const [scrollEnd, setScrollEnd] = useState(false)

	useEffect(() => {
		const el = ref.current
		if (!el) return

		const update = () => {
			const { scrollLeft, scrollWidth, clientWidth } = el
			setScrollStart(scrollLeft <= 5)
			setScrollEnd(scrollLeft + clientWidth >= scrollWidth - 5)
		}

		update()
		el.addEventListener('scroll', update)
		window.addEventListener('resize', update)

		return () => {
			el.removeEventListener('scroll', update)
			window.removeEventListener('resize', update)
		}
	}, [])
	const scroll = (dir: 'left' | 'right') => {
		if (!ref.current) return

		ref.current.scrollBy({
			left: dir === 'left' ? -cardWidth * scrollCount : cardWidth * scrollCount,
			behavior: 'smooth',
		})
	}
	return (
		<div className='group duration-300 relative -ml-2'>
			<div
				ref={ref}
				className={`grid grid-flow-col auto-cols-[130px] md:auto-cols-[${cardWidth}px] overflow-x-auto snap-x snap-mandatory scroll-smooth overscroll-x-contain`}
				style={{
					scrollbarWidth: 'none',
				}}>
				{children}

				<div
					className={`pointer-events-none absolute left-0 top-0 bottom-0 z-10 w-8 md:w-16 bg-linear-to-r from-background to-transparent ${scrollStart ? 'hidden!' : ''
						}`}
				/>
				<div
					className={`pointer-events-none absolute right-0 top-0 bottom-0 z-10 w-8 md:w-16 bg-linear-to-l from-background to-transparent ${scrollEnd ? 'hidden!' : ''
						}`}
				/>

				<button
					onClick={() => scroll('left')}
					className={`absolute left-0 top-1/2 z-10 -translate-y-1/2 bg-subtle rounded-full w-8 h-8 items-center justify-center hidden group-hover:flex cursor-pointer ${scrollStart ? 'hidden!' : ''
						}`}>
					<ChevronLeftIcon className='opacity-60 hover:opacity-100 duration-300' />
				</button>
				<button
					onClick={() => scroll('right')}
					className={`absolute right-0 top-1/2 z-10 -translate-y-1/2 bg-subtle  rounded-full w-8 h-8 items-center justify-center hidden group-hover:flex cursor-pointer ${scrollEnd ? 'hidden!' : ''
						}`}>
					<ChevronRightIcon className='opacity-60 hover:opacity-100 duration-300' />
				</button>
			</div>
		</div>
	)
}
