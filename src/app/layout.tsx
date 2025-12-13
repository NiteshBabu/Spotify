import '@/globals.css'
import HomepagePanels from './components/HomepagePanels'

export default function RootLayout({
	children,
}: {
	children: React.ReactNode
}) {
	return (
		<html lang='en'>
			<body className='h-screen bg-black overflow-hidden'>
				<HomepagePanels children={children} />
			</body>
		</html>
	)
}
