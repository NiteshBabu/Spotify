'use client'

import { SpotifyLogo } from '@/components/icons'
import { useSignup } from '@/store/signup.store'
import { ChevronLeft } from 'lucide-react'
import { OTPStep } from './components/OTPStep'
import { PasswordStep } from './components/PasswordStep'
import { ProfileStep } from './components/ProfileStep'
import { TermsConditionsStep } from './components/TermsConditionsStep'
import { useSyncSignupStepWithUrl } from './hooks/useSyncSignupStepWithUrl'

export default function Page() {
	return <CreateProfileJourney />
}

function CreateProfileJourney() {
	useSyncSignupStepWithUrl()
	const { step, update } = useSignup()

	return (
		<div className='flex justify-center px-4 w-md'>
			<div className='pt-12'>
				<SpotifyLogo className='m-auto mb-6' size={32} />
				<div className='mt-4 h-0.5 w-full bg-subtle'>
					<div
						className='h-full bg-spotify'
						style={{ width: `${(step / 4) * 100}%` }}
					/>
				</div>
				<div className='flex items-center gap-3 text-sm text-neutral-400'>
					<button
						className='text-white/60 -ml-10 cursor-pointer hover:scale-101 hover:text-white'
						onClick={() =>
							update({
								step: Math.max(step - 1, 1) as 1 | 2 | 3 | 4,
							})
						}>
						<ChevronLeft size={35} className='stroke-[1.5px]' />
					</button>
					<span>Step {step} of 4</span>
				</div>

				{(() => {
					switch (step) {
						case 1:
							return <PasswordStep />
						case 2:
							return <ProfileStep />
						case 3:
							return <TermsConditionsStep />
						case 4:
							return <OTPStep />
					}
				})()}
			</div>
		</div>
	)
}
