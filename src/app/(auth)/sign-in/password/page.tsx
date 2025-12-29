'use client'

import { SpotifyButton } from '@/components/ui/SpotifyButtons'
import { cn } from '@/lib/utils'
import { useSignIn } from '@clerk/nextjs'
import { InfoIcon } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { toast } from 'sonner'

export default function Page() {
	const { signIn, isLoaded, setActive } = useSignIn()
	const router = useRouter()
	const [password, setPassword] = useState('')
	const [error, setError] = useState<string | null>(null)
	const [loading, setLoading] = useState(false)

	if (!isLoaded) return null

	async function handleSubmit() {
		try {
			setLoading(true)
			setError(null)

			const email = sessionStorage.getItem('login_email')
			if (!email) {
				router.replace('/sign-in')
				return
			}

			const result = await signIn?.create({
				identifier: email,
				password,
			})

			if (result && result.status === 'complete') {
				await setActive({
					session: result.createdSessionId,
				})
				toast.success('Logged in successfully!')
				router.push('/')
			} else {
				console.log(result)
			}
		} catch (err: any) {
			setError(err.errors?.[0]?.message ?? 'Something went wrong')
		} finally {
			setLoading(false)
		}
	}

	return (
		<div className='min-h-screen bg-black flex items-center justify-center text-white'>
			<div className='w-full max-w-sm grid gap-2'>
				<h1 className='text-2xl font-bold mb-6'>Your Password</h1>

				<input
					onChange={(e) => setPassword(e.target.value)}
					className={cn(
						'w-full bg-black border border-neutral-600 rounded px-4 py-3',
						error && 'border-red-400'
					)}
					type='password'
					placeholder='Enter password'
					value={password}
				/>
				{error && (
					<p className='text-red-400 text-sm mt-3 flex gap-1'>
						<InfoIcon />
						{error}
					</p>
				)}

				<SpotifyButton
					buttonType='pill'
					onClick={handleSubmit}
					disabled={loading}
					className='w-full bg-spotify text-black font-bold py-3 hover:scale-101 mt-4'
					size='lg'>
					Sign in
				</SpotifyButton>
			</div>
		</div>
	)
}
