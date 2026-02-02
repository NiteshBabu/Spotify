import { DialogContent } from '@/components/ui/dialog'
import { DialogTitle } from '@radix-ui/react-dialog'
import { IArtistExternal } from '../page'
import { ArtistBio } from './ArtistBio'
import { ArtistStats } from './ArtistStats'

export function ArtistAboutModalContent({
	artist,
}: {
	artist: IArtistExternal
}) {
	return (
		<DialogContent className='min-w-3xl p-0 border-none overflow-hidden rounded-md'>
			<DialogTitle className='sr-only'>{artist.name}</DialogTitle>
			<div className='max-h-[75vh] overflow-y-auto '>
				<ArtistMediaCarousel
					images={
						artist.imageContent.gallery.items.map(
							(item) => item.sources?.[0] as any,
						) || []
					}
				/>

				<div className='flex gap-10 px-8 py-6'>
					<ArtistStats artist={artist} />
					<ArtistBio artist={artist} />
				</div>
			</div>
		</DialogContent>
	)
}

function ArtistMediaCarousel({ images }: { images: { url: string }[] }) {
	return (
		<div className='relative bg-black'>
			<div className='flex overflow-x-auto snap-x snap-mandatory'>
				{images.map((img) => (
					<img
						key={img.url}
						src={img.url}
						className=' h-[460px] w-full object-contain snap-center shrink-0'
					/>
				))}
			</div>
		</div>
	)
}
