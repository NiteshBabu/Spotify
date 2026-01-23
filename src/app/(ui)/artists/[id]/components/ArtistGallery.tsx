'use client'

import { ArrowLeftIcon, ArrowRightIcon } from 'lucide-react'
import { useState } from 'react'

export function ArtistGallery({ images }: { images: { url: string }[] }) {
	const [open, setOpen] = useState(false)
	const [active, setActive] = useState(0)

	function openModal(i: number) {
		setActive(i)
		setOpen(true)
	}

	return (
		<>
			<div className='grid grid-flow-col auto-cols-[200px] gap-4 overflow-x-auto pb-4'>
				{images
					?.sort(() => Math.random() - 0.5)
					.map((img, indx) => (
						<div
							key={indx}
							className='relative w-full aspect-square cursor-pointer group'
							onClick={() => openModal(indx)}>
							<img
								src={img.url}
								alt="Singer's Image"
								className='object-cover rounded-lg group-hover:opacity-80 transition fill'
							/>
						</div>
					))}
			</div>

			{open && (
				<div
					className='fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center'
					onClick={() => setOpen(false)}>
					<div className='relative w-[70vw] h-[70vh] '>
						<img
							src={images[active].url}
							alt='Singer'
							className='object-contain rounded-lg m-auto'
						/>
					</div>

					<button
						onClick={(e) => {
							e.stopPropagation()
							setActive((active - 1 + images.length) % images.length)
						}}
						className='group absolute left-10 text-4xl text-white hover:scale-110 duration-300 bg-elevated rounded-full p-2 cursor-pointer'>
						<ArrowLeftIcon className='group-hover:stroke-spotify' />
					</button>

					<button
						onClick={(e) => {
							e.stopPropagation()
							setActive((active + 1) % images.length)
						}}
						className='group absolute right-10 text-4xl text-white hover:scale-110 duration-300 bg-elevated rounded-full p-2 cursor-pointer'>
						<ArrowRightIcon className='group-hover:stroke-spotify' />
					</button>
				</div>
			)}
		</>
	)
}
