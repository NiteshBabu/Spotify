'use client'

import { SpotifyLoader } from '@/components/SpotifyLoader'
import { SpotifyButton } from '@/components/ui/SpotifyButtons'
import { useSignup } from '@/store/signup.store'
import { useSignUp } from '@clerk/nextjs'
import { CheckIcon, EyeIcon, EyeOffIcon } from 'lucide-react'
import { useState } from 'react'

export function PasswordStep() {
	const { password, update } = useSignup()
	const [showPassword, setShowPasword] = useState(false)
	const { signUp } = useSignUp()

	const [loading, setLoading] = useState(false)

	async function onNext() {
		setLoading(true)

		try {
			await signUp?.update({
				password,
			})
			update({ step: 2 })
		} catch (err: any) {
			console.log(err)
		} finally {
			setLoading(false)
		}
	}
	const rules = validatePassword(password)
	const isValid = rules.hasLetter && rules.hasNumberOrSymbol && rules.hasLength

	return (
		<div className='w-[22rem] grid gap-4'>
			<h1 className='mt-4 text-2xl font-bold text-white'>Create a password</h1>
			<div className='relative mb-4'>
				<label htmlFor='password' className='block text-sm text-white font-semibold'>
					Password
				</label>
				<input
					id='password'
					type={showPassword ? 'text' : 'password'}
					value={password}
					onChange={(e) => update({ password: e.target.value })}
					className='w-full border border-subtle rounded px-4 py-3 pr-12 focus:outline-none focus:border-white'
					autoFocus
				/>

				<button
					type='button'
					aria-label={showPassword ? 'Hide password' : 'Show password'}
					onClick={() => setShowPasword((old) => !old)}
					className='absolute right-3 top-1/2 -translate-y-1/2 text-white/60 hover:text-white focus:outline-none cursor-pointer'>
					{showPassword ? <EyeOffIcon size={18} /> : <EyeIcon size={18} />}
				</button>
			</div>

			<div className='space-y-3 mb-10'>
				<p className='text-sm text-white/60'>
					Your password must contain at least
				</p>

				<Rule ok={rules.hasLetter}>1 letter</Rule>
				<Rule ok={rules.hasNumberOrSymbol}>
					1 number or special character (example: # ? ! &)
				</Rule>
				<Rule ok={rules.hasLength}>10 characters</Rule>
			</div>

			<SpotifyButton
				buttonType='pill'
				onClick={onNext}
				disabled={loading || !isValid}
				className='w-full bg-spotify text-black font-bold py-3'
				size='lg'>
				{loading ? <SpotifyLoader className='bg-black h-4 my-1' /> : 'Next'}
			</SpotifyButton>
		</div>
	)
}
function validatePassword(password: string) {
	return {
		hasLetter: /[a-zA-Z]/.test(password),
		hasNumberOrSymbol: /[\d\W]/.test(password),
		hasLength: password.length >= 10,
	}
}
function Rule({ ok, children }: { ok: boolean; children: React.ReactNode }) {
	return (
		<div className='flex items-center gap-2 text-sm'>
			<span
				className={`h-4 w-4 p-[2px] rounded-full flex items-center justify-center ${
					ok ? 'bg-spotify' : 'border border-white'
				}`}>
				{ok && <CheckIcon />}
			</span>
			<span className={ok ? 'text-white' : 'text-white/60'}>{children}</span>
		</div>
	)
}
