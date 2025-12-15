import { ITrack } from '@/interfaces/track'
import { formatDurationHuman } from '@/utils'
import { useRouter } from 'next/navigation'

function TracklistTable({ tracks }: { tracks: ITrack[] }) {
	const router = useRouter()
	if (!tracks) return
	return (
		<table className='w-full text-left'>
			<tbody>
				{tracks.map((t: any, idx: number) => (
					<tr
						key={t.id}
						className='group hover:bg-neutral-800/60 transition cursor-pointer'
						onClick={() => router.push(`/tracks/${t.id}`)}>
						<td className='py-3 px-4 text-neutral-400 w-10'>{idx + 1}</td>

						<td className='py-3 px-4 font-medium'>{t.name}</td>

						<td className='py-3 px-4 text-neutral-400'>
							{t.artists.map((a: any) => a.name).join(', ')}
						</td>

						<td className='py-3 px-4 text-neutral-400 text-sm'>
							{formatDurationHuman(t.duration_ms, 'short')}
						</td>
					</tr>
				))}
			</tbody>
		</table>
	)
}

export default TracklistTable
