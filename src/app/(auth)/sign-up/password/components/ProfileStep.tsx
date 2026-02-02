'use client'

import { SpotifyLoader } from '@/components/SpotifyLoader'
import { SpotifyButton } from '@/components/ui/SpotifyButtons'
import { useSignup } from '@/store/signup.store'
import { useSignUp } from '@clerk/nextjs'
import { isBefore, isValid, parse, subYears } from 'date-fns'
import { InfoIcon } from 'lucide-react'
import { useMemo, useState } from 'react'

const MONTHS = [
	'January',
	'February',
	'March',
	'April',
	'May',
	'June',
	'July',
	'August',
	'September',
	'October',
	'November',
	'December',
]

export function ProfileStep() {
	const [error, setError] = useState<string | null>(null)
	const [loading, setLoading] = useState(false)
	const { name, year, month, day, gender, update } = useSignup()
	const { signUp } = useSignUp()

	async function onNext() {
		setLoading(true)
		setError(null)
		try {
			await signUp?.update({
				firstName: name,
				unsafeMetadata: {
					name,
					dob: new Date(Number(year), Number(month), Number(day)),
					gender,
				},
			})

			await signUp?.prepareEmailAddressVerification({
				strategy: 'email_code',
			})

			update({ step: 3 })
		} catch (err: any) {
			setError(err.message ?? 'Something went wrong')
			console.log(err)
		} finally {
			setLoading(false)
		}
	}

	const isDobValid = useMemo(() => {
		const result = isValidDOB(year, month, day)
		if (year && month && day && !result) {
			setError(
				"Check your dob format, make sure you're 13 years or older to use spotify"
			)
		} else {
			setError(null)
		}

		return result
	}, [year, month, day])

	const isValid = name.trim().length > 0 && isDobValid && gender

	return (
		<div className='w-[22rem] grid gap-4'>
			{error && (
				<div className='bg-red-500 p-4 rounded-sm flex gap-1 items-start'>
					<InfoIcon size={16} className='text-red-700' />
					<p className='text-sm mt-[-3px]'>{error}</p>
				</div>
			)}

			<h1 className='mt-4 text-2xl font-bold text-white'>
				Tell us about yourself
			</h1>
			<div className='mb-2'>
				<label className='block text-sm font-semibold text-white mb-1'>
					Name
				</label>
				<p className='text-sm text-white/60 mb-2'>
					This name will appear on your profile
				</p>
				<input
					value={name}
					onChange={(e) => update({ name: e.target.value })}
					className='w-full rounded-sm border border-white/60 px-4 py-3 focus:border-white focus:outline-none'
				/>
			</div>
			<div className='mb-2'>
				<label className='block text-sm font-semibold text-white mb-1'>
					Date of birth
				</label>

				<div className='flex gap-3'>
					<input
						placeholder='yyyy'
						value={year}
						onChange={(e) => update({ year: e.target.value })}
						className='w-1/3 rounded-sm border border-white/60 px-3 py-3 focus:border-white focus:outline-none'
					/>

					<select
						value={month}
						onChange={(e) => update({ month: e.target.value })}
						className='w-2/3 rounded-sm border border-white/60 px-3 py-3 focus:border-white focus:outline-none bg-background'>
						<option value=''>Month</option>
						{MONTHS.map((m, i) => (
							<option key={m} value={i}>
								{m}
							</option>
						))}
					</select>

					<input
						placeholder='dd'
						value={day}
						onChange={(e) => update({ day: e.target.value })}
						className='w-1/3 rounded-sm border border-white/60 px-3 py-3 focus:border-white focus:outline-none'
					/>
				</div>
			</div>

			<div className='mb-10'>
				<label className='block text-sm font-semibold text-white mb-1'>
					Gender
				</label>
				<p className='text-sm text-white/60 mb-4'>
					We use your gender to help personalize our content recommendations and
					ads for you.
				</p>

				<div className='flex flex-wrap gap-4 text-sm text-white'>
					{[
						'Man',
						'Woman',
						'Non-binary',
						'Something else',
						'Prefer not to say',
					].map((g) => (
						<label key={g} className='flex items-center gap-2 cursor-pointer'>
							<input
								type='radio'
								name='gender'
								value={g}
								checked={gender === g}
								onChange={() => update({ gender: g })}
								className='accent-spotify'
							/>
							{g}
						</label>
					))}
				</div>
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

function isValidDOB(year: string, month: string, day: string) {
	if (!year || !month || !day) return false

	const date = parse(`${year}-${month}-${day}`, 'yyyy-M-d', new Date())

	if (!isValid(date)) return false

	if (!isBefore(date, new Date())) return false

	const thirteenYearsAgo = subYears(new Date(), 13)
	if (!isBefore(date, thirteenYearsAgo)) return false

	return true
}
