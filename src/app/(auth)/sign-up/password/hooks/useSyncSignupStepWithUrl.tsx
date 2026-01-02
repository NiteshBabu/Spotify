import { useSignup } from '@/store/signup.store'
import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useRef } from 'react'

function clampStep(value: number): 1 | 2 | 3 | 4 {
	if (value <= 1) return 1
	if (value >= 4) return 4
	return value as 1 | 2 | 3 | 4
}

export function useSyncSignupStepWithUrl() {
	const searchParams = useSearchParams()
	const router = useRouter()

	const { step, update } = useSignup()

	const initialized = useRef(false)

	useEffect(() => {
		if (initialized.current) return

		const param = Number(searchParams.get('step'))
		if (!Number.isNaN(param)) {
			update({ step: clampStep(param) })
		}

		initialized.current = true
	}, [searchParams, update])

	useEffect(() => {
		router.replace(`?step=${step}`)
	}, [step, router])
}
