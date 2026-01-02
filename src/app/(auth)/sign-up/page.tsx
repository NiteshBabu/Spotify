'use client'

import {
	AppleLogo,
	FacebookLogo,
	GoogleLogo,
	SpotifyLogo,
} from '@/components/icons'
import { SpotifyLoader } from '@/components/SpotifyLoader'
import { SpotifyButton } from '@/components/ui/SpotifyButtons'
import { useSignup } from '@/store/signup.store'
import { useSignUp } from '@clerk/nextjs'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'


export default function SignUpPage() {
	const { signUp, isLoaded } = useSignUp()
	const { email, update } = useSignup()

	const router = useRouter()

	const [loading, setLoading] = useState(false)
	const [error, setError] = useState<string | null>(null)

	if (!isLoaded) return null

	async function handleContinue() {
		try {
			setLoading(true)
			setError(null)

			await signUp?.create({
				emailAddress: email,
			})
			router.push(`/sign-up/password`)
		} catch (err: any) {
			setError(err.message ?? 'Something went wrong')
		} finally {
			setLoading(false)
		}
	}
	const isEmailValid = EMAIL_REGEX.test(email.trim())

	return (
		<div className='h-full'>
			<div className='w-full max-w-sm text-white text-center px-6'>
				<SpotifyLogo className='m-auto mb-6' size={32} />
				<h1 className='text-5xl font-bold mb-8 font-secondary tracking-tight'>
					Sign up to start listening
				</h1>

				<label className='block text-left text-sm mb-2 font-bold'>Email</label>
				<input
					type='email'
					onChange={(e) => update({ email: e.target.value })}
					className='w-full border border-subtle rounded px-4 py-3 mb-4 focus:outline-none focus:border-white'
					value={email}
				/>
				{error && <p className='text-red-400 text-sm mb-2'>{error}</p>}

				<SpotifyButton
					buttonType='pill'
					onClick={handleContinue}
					disabled={loading || !isEmailValid}
					className='w-full bg-spotify text-black font-bold py-3'
					size='lg'>
					{loading ? <SpotifyLoader className='bg-black h-4 my-1' /> : 'Next'}
				</SpotifyButton>

				<div className='my-6 flex items-center gap-4 text-white/60'>
					<div className='h-px bg-subtle flex-1' />
					or
					<div className='h-px bg-subtle flex-1' />
				</div>
				<div className='grid gap-4'>
					<AuthButton
						label='Continue with Google'
						onClick={() =>
							signUp.authenticateWithRedirect({
								strategy: 'oauth_google',
								redirectUrl: '/sign-in/callback',
								redirectUrlComplete: '/',
							})
						}
						icon={<GoogleLogo size={25} />}
					/>

					<AuthButton
						label='Continue with Facebook'
						onClick={() =>
							signUp.authenticateWithRedirect({
								strategy: 'oauth_facebook',
								redirectUrl: '/sign-in/callback',
								redirectUrlComplete: '/',
							})
						}
						icon={<FacebookLogo size={25} />}
					/>

					<AuthButton
						label='Continue with Apple'
						onClick={() =>
							signUp.authenticateWithRedirect({
								strategy: 'oauth_apple',
								redirectUrl: '/sign-in/callback',
								redirectUrlComplete: '/',
							})
						}
						icon={<AppleLogo size={25} />}
					/>

					<p className='text-white/60 mt-8 grid gap-4'>
						Don't have an account?{' '}
						<Link
							href='/sign-up'
							className='text-white font-bold hover:underline hover:scale-105 duration-200 transition'>
							Sign up
						</Link>
					</p>
				</div>
			</div>
			<div id='clerk-captcha' />
		</div>
	)
}

function AuthButton({
	label,
	onClick,
	icon,
}: {
	label: string
	onClick: () => void
	icon: React.ReactNode
}) {
	return (
		<SpotifyButton
			buttonType='outline'
			onClick={onClick}
			className='w-full py-3 text-base outline-white/60 flex relative'>
			<span className='absolute left-6'>{icon}</span>
			<span className='font-bold'>{label}</span>
		</SpotifyButton>
	)
}
