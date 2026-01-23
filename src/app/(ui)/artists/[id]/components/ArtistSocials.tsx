import {
	ExternalLinkIcon,
	FacebookIcon,
	InstagramIcon,
	TwitterIcon,
} from 'lucide-react'
import Link from 'next/link'
import { IArtistExternal } from '../page'

export function ArtistSocials({ artist }: { artist: IArtistExternal }) {
	const links = artist?.profile.externalLinks.items ?? []

	if (links.length === 0) return null

	return (
		<div className='space-y-4'>
			{links.map((link) => {
				const icon = SOCIAL_ICON_MAP[link.name.toLowerCase()]

				return (
					<Link
						key={link.url}
						href={link.url}
						target='_blank'
						rel='noopener noreferrer'
						className='flex items-center gap-2 text-sm font-semibold hover:underline text-white'>
						<span>{icon}</span>

						<span>{link.name}</span>
					</Link>
				)
			})}
		</div>
	)
}
const SOCIAL_ICON_MAP: Record<string, React.ReactNode> = {
	facebook: <FacebookIcon size={18} />,
	instagram: <InstagramIcon size={18} />,
	twitter: <TwitterIcon size={18} />,
	wikipedia: <ExternalLinkIcon size={18} />,
}
