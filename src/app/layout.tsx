import RootProvider from '@/components/Providers/RootProvider'
import '@/globals.css'
import { Inter } from 'next/font/google'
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
			<html lang='en'>
				<body
					className={`${inter.className} h-screen bg-black overflow-hidden`}>
					<Header />
					<HomepagePanels children={children} />
				</body>
			</html>
		</RootProvider>
	)
}
