import Header from '@/components/Header'
import HomepagePanels from './components/HomepagePanels'
import MobileBottomNav from './components/MobileBottomNav'

export default function Layout({ children }: { children: React.ReactNode }) {
	return (
		<>
			<Header />
			<main>
				<HomepagePanels>{children}</HomepagePanels>
			</main>
			<MobileBottomNav />
		</>
	)
}
