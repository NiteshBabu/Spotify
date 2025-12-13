import RootProvider from '@/components/Providers/RootProvider'
import '@/globals.css'
import Header from './components/Header'
import HomepagePanels from './components/HomepagePanels'

export default function RootLayout({
	children,
}: {
	children: React.ReactNode
}) {
	return (
		<RootProvider>
			<html lang='en'>
				<body className='h-screen bg-black overflow-hidden'>
					<Header />
					<HomepagePanels children={children} />
				</body>
			</html>
		</RootProvider>
	)
}
