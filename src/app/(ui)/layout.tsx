import Header from '@/components/Header'
import HomepagePanels from './components/HomepagePanels'

export default function Layout({ children }: { children: React.ReactNode }) {
	return (
		<>
			<Header />
			<main>
				<HomepagePanels>{children}</HomepagePanels>
			</main>
		</>
	)
}
