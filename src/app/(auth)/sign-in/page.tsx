'use client'

import { AppleLogo, FacebookLogo, GoogleLogo } from '@/components/icons'
import { SpotifyLoader } from '@/components/SpotifyLoader'
import { SpotifyButton } from '@/components/ui/SpotifyButtons'
import { EMAIL_REGEX } from '@/lib/constants'
import { useSignIn } from '@clerk/nextjs'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

export default function SignInPage() {
	const { signIn, isLoaded } = useSignIn()
	const router = useRouter()

	const [identifier, setIdentifier] = useState('')
	const [loading, setLoading] = useState(false)
	const [error, setError] = useState<string | null>(null)

	if (!isLoaded) return null

	async function handleContinue() {
		try {
			setLoading(true)
			setError(null)

			const result = await signIn?.create({
				identifier,
			})
			if (result && result.status === 'needs_first_factor') {
				const factors = result.supportedFirstFactors?.map((f) => f.strategy)
				if (!factors || factors.length === 0) {
					// likely new user, redirect to signup
					router.push('sign-up')
					return
				}

				if (factors.includes('password')) {
					sessionStorage.setItem('login_email', identifier)
					router.push('/sign-in/password')
					return
				}
			}
		} catch (err: any) {
			setError(err.errors?.[0]?.message ?? 'Something went wrong')
		} finally {
			setLoading(false)
		}
	}
	const isIdentifierValid = EMAIL_REGEX.test(identifier.trim())

	return (
		<div className='w-[24rem] text-white text-center px-6'>
			<h1 className='text-5xl font-bold mb-8 font-secondary tracking-tighter text-center'>
				Welcome Back
				<span className='block'>Nitesh</span>
			</h1>

			<label className='block text-left text-sm mb-2 font-bold'>Email</label>

			<input
				type='email'
				onChange={(e) => setIdentifier(e.target.value)}
				className='w-full border border-subtle rounded-sm px-4 py-3 mb-4 focus:outline-none focus:border-white'
				value={identifier}
			/>

			<SpotifyButton
				buttonType='pill'
				onClick={handleContinue}
				disabled={loading || !isIdentifierValid}
				className='w-full bg-spotify text-black font-bold py-3'
				size='lg'>
				{loading ? <SpotifyLoader className='bg-black h-4 my-1' /> : 'Continue'}
			</SpotifyButton>

			{error && <p className='text-red-400 text-sm mt-3'>{error}</p>}

			<div className='my-6 flex items-center gap-4 text-neutral-400'>
				<div className='h-px bg-subtle flex-1' />
				or
				<div className='h-px bg-subtle flex-1' />
			</div>
			<div className='grid gap-4'>
				<AuthButton
					label='Continue with Google'
					onClick={() =>
						signIn.authenticateWithRedirect({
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
						signIn.authenticateWithRedirect({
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
						signIn.authenticateWithRedirect({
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
