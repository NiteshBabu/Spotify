import { ReactNode, useEffect, useLayoutEffect, useRef, useState } from 'react'

type SpotifyMarqueeProps = {
	children: ReactNode
	className?: string
}

export function SpotifyMarquee({
	children,
	className = '',
}: SpotifyMarqueeProps) {
	const containerRef = useRef<HTMLDivElement>(null)
	const textRef = useRef<HTMLSpanElement>(null)
	const [active, setActive] = useState(false)

	const measure = () => {
		const container = containerRef.current
		const text = textRef.current
		if (!container || !text) return

		setActive(false)
		text.style.animation = 'none'

		const isOverflowing = text.scrollWidth - container.clientWidth > 10
		if (!isOverflowing) return

		const distance = text.scrollWidth - container.clientWidth
		const duration = distance / 6

		text.style.setProperty('--marquee-distance', `${distance}px`)
		text.style.animation = `spotify-marquee ${duration}s linear infinite`
		setActive(true)
	}
	useLayoutEffect(() => {
		const timer = setTimeout(measure, 1800)
		return () => clearTimeout(timer)
	}, [children])

	useLayoutEffect(() => {
		const container = containerRef.current
		if (!container) return

		let rafId: number | null = null

		const ro = new ResizeObserver(() => {
			if (rafId) cancelAnimationFrame(rafId)
			rafId = requestAnimationFrame(measure)
		})

		ro.observe(container)

		return () => {
			if (rafId) cancelAnimationFrame(rafId)
			ro.disconnect()
		}
	}, [])

	useEffect(() => {
		if (!textRef.current) return
		textRef.current.style.animationPlayState = active ? 'running' : 'paused'
	}, [active])


	return (
		<div
			ref={containerRef}
			className={`relative overflow-hidden whitespace-nowrap w-full ${className}`}
			onMouseEnter={() => setActive(false)}
			onMouseLeave={() => setActive(true)}>
			<span ref={textRef} className='inline-block pr-5 will-change-transform'>
				{children}
			</span>
			<div className='pointer-events-none absolute left-0 top-0 h-full w-5 bg-linear-to-r from-black to-transparent blur-xl rounded-2xl' />
			<div className='pointer-events-none absolute right-0 top-0 h-full w-5 bg-linear-to-l from-black to-transparent blur-xl rounded-2xl' />

			<style>{`
        @keyframes spotify-marquee {
          0% { transform: translateX(0); }
          15% { transform: translateX(0); }
          30% { transform: translateX(0); }
          45% { transform: translateX(calc(-1 * var(--distance))); }
          55% { transform: translateX(calc(-1 * var(--distance))); }
          65% { transform: translateX(calc(-1 * var(--distance))); }
          75% { transform: translateX(calc(-1 * var(--distance))); }
          85% { transform: translateX(0); }
          100% { transform: translateX(0); }
        }
      `}</style>
		</div>
	)
}
