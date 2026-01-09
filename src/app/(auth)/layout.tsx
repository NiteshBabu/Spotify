import { SpotifyLogo } from '@/components/icons'

export default function Layout({ children }: { children: React.ReactNode }) {
	return (
		<>
			<main className='bg-background h-screen overflow-hidden flex justify-center pt-25'>
				<div className=''>
					<SpotifyLogo className='m-auto mb-6' size={30} />
					{children}
				</div>
			</main>
		</>
	)
}
