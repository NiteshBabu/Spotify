import RootProvider from '@/components/Providers/RootProvider'
import '@/globals.css'
import { ClerkProvider } from '@clerk/nextjs'
import { Inter } from 'next/font/google'
import { Toaster } from 'sonner'
const inter = Inter({
	subsets: ['latin'],
})

export default function RootLayout({
	children,
}: {
	children: React.ReactNode
}) {
	return (
		<ClerkProvider>
			<html lang='en' className='dark'>
				<body className={`${inter.className} bg-black`}>
					<RootProvider>
						<Toaster
							icons={{
								success: '👍',
							}}
							position='bottom-center'
							offset={{ bottom: 150 }}
							toastOptions={{
								className: 'text-base! w-fit! ml-20',
							}}
						/>
						{children}
					</RootProvider>
				</body>
			</html>
		</ClerkProvider>
	)
}
