'use client'

import { SpotifyLoader } from '@/components/SpotifyLoader'
import { SpotifyButton } from '@/components/ui/SpotifyButtons'
import { useSignup } from '@/store/signup.store'
import { useSignUp } from '@clerk/nextjs'
import { InfoIcon } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { toast } from 'sonner'

export function OTPStep() {
	const [error, setError] = useState(null)
	const [loading, setLoading] = useState(false)

	const { name, otp, update, reset } = useSignup()
	const { signUp, setActive } = useSignUp()
	const router = useRouter()

	async function finish() {
		setLoading(true)
		try {
			const result = await signUp?.attemptEmailAddressVerification({
				code: otp,
			})

			if (result?.status === 'complete') {
				await setActive!({ session: result.createdSessionId })
				router.push('/')
				reset()
				toast.success(`Welcome, ${name ?? 'User'}!`)
			}
		} catch (err: any) {
			setError(err.message ?? 'Something went wrong')
			console.log(err)
		} finally {
			setLoading(false)
		}
	}
	return (
		<div className='w-[22rem] grid gap-4'>
			{error && (
				<div className='bg-red-500 p-4 rounded-sm flex gap-1 items-start'>
					<InfoIcon size={16} className='text-red-700' />
					<p className='text-sm mt-[-3px]'>{error}</p>
				</div>
			)}
			<h1 className='mt-4 text-2xl font-bold text-white'>Confirm OTP</h1>
			<div className='grid gap-4'>
				<label className='block text-sm text-white sr-only'>OTP</label>
				<p className='text-sm'>
					Please confirm the otp we just sent to your email
				</p>
				<input
					type='text'
					maxLength={6}
					value={otp}
					onChange={(e) => update({ otp: e.target.value })}
					className='w-full border border-white/60 rounded-sm px-4 py-3 mb-4 focus:outline-none focus:border-white'
					autoFocus
				/>
			</div>

			<SpotifyButton
				buttonType='pill'
				onClick={finish}
				disabled={loading || !(otp.length === 6)}
				className='w-full bg-spotify text-black font-bold py-3'
				size='lg'>
				{loading ? <SpotifyLoader className='bg-black h-4 my-1' /> : 'Confirm'}
			</SpotifyButton>
		</div>
	)
}
