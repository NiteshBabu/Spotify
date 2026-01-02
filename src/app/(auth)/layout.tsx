export default function Layout({ children }: { children: React.ReactNode }) {
	return (
		<>
			<main className='bg-background h-screen overflow-hidden flex justify-center pt-25'>
				{children}
			</main>
		</>
	)
}
