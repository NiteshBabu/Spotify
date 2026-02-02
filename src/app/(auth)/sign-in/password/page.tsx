'use client'

import { SpotifyLoader } from '@/components/SpotifyLoader'
import { SpotifyButton } from '@/components/ui/SpotifyButtons'
import { cn } from '@/lib/utils'
import { useClerk, useSignIn } from '@clerk/nextjs'
import { ChevronLeft, EyeIcon, EyeOffIcon, InfoIcon } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { OTPStep } from './components/OTPStep'

export default function Page() {
	const [email, setEmail] = useState<string | null>(null)
	const { redirectToAfterSignIn } = useClerk()
	const [password, setPassword] = useState('')
	const [needsOtp, setNeedsOtp] = useState(false)
	const [showPassword, setShowPasword] = useState(false)
	const [error, setError] = useState<string | null>(null)
	const [loading, setLoading] = useState(false)
	const { signIn, isLoaded, setActive } = useSignIn()
	const router = useRouter()

	useEffect(() => setEmail(sessionStorage.getItem('login_email') ?? null), [])

	if (!isLoaded) return null

	async function onLogin() {
		try {
			setLoading(true)
			setError(null)

			if (!email) {
				router.replace('/sign-in')
				return
			}

			const result = await signIn?.create({
				identifier: email,
				password,
			})

			if (result && result.status === 'complete') {
				await setActive!({
					session: result.createdSessionId,
				})
				toast.success('Logged in successfully!')
				redirectToAfterSignIn()

			} else if (result && result.status === 'needs_second_factor') {
				await signIn?.prepareSecondFactor({
					strategy: 'email_code',
				})
				setNeedsOtp(true)
			}
		} catch (err: any) {
			setError(err.errors?.[0]?.message ?? 'Something went wrong')
		} finally {
			setLoading(false)
		}
	}

	if (needsOtp) return <OTPStep />

	return (
		<div className='w-[22rem]'>
			<button
				className='text-white/60 -ml-3 cursor-pointer hover:scale-101 hover:text-white'
				onClick={() => router.back()}>
				<ChevronLeft size={35} className='stroke-[1.5px]' />
			</button>
			<h1 className='text-2xl font-bold mb-6'>Login with your password</h1>

			<div className='mb-4'>
				<label htmlFor='email' className='block text-sm font-semibold mb-1'>
					Email
				</label>
				<input
					id='email'
					type='text'
					disabled
					value={email ?? ''}
					className='w-full border border-subtle rounded-sm px-4 py-3 pr-12 focus:outline-none focus:border-white text-white/60'
				/>
			</div>
			<div className='relative mb-4'>
				<label htmlFor='password' className='block text-sm font-semibold mb-1'>
					Password
				</label>
				<input
					id='password'
					type={showPassword ? 'text' : 'password'}
					value={password}
					onChange={(e) => setPassword(e.target.value)}
					className={cn(
						'w-full border border-subtle rounded-sm px-4 py-3 pr-12 focus:outline-none focus:border-white',
						error && 'border-red-500',
					)}
					autoFocus
				/>

				<button
					type='button'
					aria-label={showPassword ? 'Hide password' : 'Show password'}
					onClick={() => setShowPasword((old) => !old)}
					className='absolute right-3 top-1/2  text-white/60 hover:text-white cursor-pointer'>
					{showPassword ? <EyeOffIcon size={25} /> : <EyeIcon size={25} />}
				</button>
			</div>

			{error && (
				<p className='text-red-400 text-sm mt-3 flex gap-1'>
					<InfoIcon />
					{error}
				</p>
			)}

			<SpotifyButton
				buttonType='pill'
				onClick={onLogin}
				disabled={loading || !password}
				className='w-full bg-spotify text-black font-bold py-3 mt-5'
				size='lg'>
				{loading ? <SpotifyLoader className='bg-black h-4 my-1' /> : 'Log in'}
			</SpotifyButton>
		</div>
	)
}
