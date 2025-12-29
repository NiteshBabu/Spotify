import Header from '@/components/Header'
import HomepagePanels from './components/HomepagePanels'

export default function Layout({ children }: { children: React.ReactNode }) {
	return (
		<>
			<Header />
			<main className='max-h-[calc(100vh-72px)] overflow-hidden'>
				<HomepagePanels>{children}</HomepagePanels>
			</main>
		</>
	)
}
