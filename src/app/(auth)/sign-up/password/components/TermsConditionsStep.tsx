'use client'

import { SpotifyLoader } from '@/components/SpotifyLoader'
import { SpotifyButton } from '@/components/ui/SpotifyButtons'
import { useSignup } from '@/store/signup.store'
import { useSignUp } from '@clerk/nextjs'
import { useState } from 'react'

export function TermsConditionsStep() {
	const [error, setError] = useState(null)
	const [loading, setLoading] = useState(false)
	const { marketingConsent, sharingConsent, update } = useSignup()
	const { signUp, setActive } = useSignUp()

	async function onSignup() {
		setLoading(true)
		try {
			await signUp?.prepareEmailAddressVerification({
				strategy: 'email_code',
			})
			update({ step: 4 })
		} catch (err: any) {
			setError(err.errors?.[0]?.message ?? 'Something went wrong')
			console.log(err)
		} finally {
			setLoading(false)
		}
	}
	return (
		<div className='w-[22rem] grid gap-4'>
			{error && <p className='text-red-400 text-sm mt-3'>{error}</p>}
			<h1 className='mt-4 text-2xl font-bold text-white'>Terms & Conditions</h1>
			<div className='grid gap-4 mb-10'>
				<label className='flex items-baseline gap-4 text-sm text-white bg-subtle p-4 rounded-md '>
					<input
						type='checkbox'
						onChange={(e) => update({ marketingConsent: !marketingConsent })}
						className='border border-white/60 focus:border-white focus:outline-none'
						checked={marketingConsent}
					/>
					I would prefer not to receive marketing messages from Spotify
				</label>
				<label className='flex items-baseline gap-4 text-sm text-white bg-subtle p-4 rounded-md '>
					<input
						type='checkbox'
						onChange={(e) => update({ sharingConsent: !sharingConsent })}
						className='border border-white/60 focus:border-white focus:outline-none'
						checked={sharingConsent}
					/>
					Share my registration data with Spotify's content providers for
					marketing purposes.
				</label>
			</div>

			<SpotifyButton
				buttonType='pill'
				onClick={onSignup}
				disabled={loading}
				className='w-full bg-spotify text-black font-bold py-3'
				size='lg'>
				{loading ? <SpotifyLoader className='bg-black h-4 my-1' /> : 'Next'}
			</SpotifyButton>
		</div>
	)
}
