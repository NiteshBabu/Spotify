import Link from 'next/link';
import { IArtistExternal } from '../page';

type BioPart =
	| { type: 'text'; value: string }
	| { type: 'artist'; id: string; name: string }

export function parseSpotifyBio(bio: string): BioPart[] {
	const parts: BioPart[] = []

	const regex = /<a href="spotify:artist:([^"]+)">([^<]+)<\/a>/g

	let lastIndex = 0
	let match

	while ((match = regex.exec(bio)) !== null) {
		const [full, id, name] = match

		if (match.index > lastIndex) {
			parts.push({
				type: 'text',
				value: bio.slice(lastIndex, match.index),
			})
		}

		parts.push({
			type: 'artist',
			id: id,
			name,
		})

		lastIndex = match.index + full.length
	}

	if (lastIndex < bio.length) {
		parts.push({
			type: 'text',
			value: bio.slice(lastIndex),
		})
	}

	return parts
}

export function ArtistBio({ artist }: { artist: IArtistExternal }) {
	const parts = parseSpotifyBio(artist.profile.biography.text)

	return (
		<div className='space-y-10'>
			<p className='text-sm leading-relaxed text-neutral-300'>
				{parts.map((part, i) =>
					part.type === 'text' ? (
						<span key={i}>{part.value}</span>
					) : (
						<Link
							key={i}
							href={`/artists/${part.id}`}
							className='font-semibold text-white hover:underline'>
							{part.name}
						</Link>
					),
				)}
			</p>
			<div className='flex gap-2 items-center'>
				<img
					src={artist.images?.[0].url}
					alt={artist.name}
					className='rounded-full w-8 aspect-square'
				/>
				<p>Posted By {artist.name}</p>
			</div>
		</div>
	)
}
