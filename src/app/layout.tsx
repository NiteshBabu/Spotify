import RootProvider from '@/components/Providers/RootProvider'
import '@/globals.css'
import { Inter } from 'next/font/google'
import { Toaster } from 'sonner'
import Header from './components/Header'
import HomepagePanels from './components/HomepagePanels'
const inter = Inter({
	subsets: ['latin'],
})

export default function RootLayout({
	children,
}: {
	children: React.ReactNode
}) {
	return (
		<RootProvider>
			<html lang='en' className='dark'>
				<body className={`${inter.className} bg-black`}>
					<Header />
					<main className='max-h-[calc(100vh-72px)] overflow-hidden'>
						<HomepagePanels>{children}</HomepagePanels>
						<Toaster
							icons={{
								success: "👍",
							}}
							position='bottom-center'
							offset={{ bottom: 150 }}
							toastOptions={{
								className: 'text-base! w-fit!',
							}}
						/>
					</main>
				</body>
			</html>
		</RootProvider>
	)
}
