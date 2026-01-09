import { create } from 'zustand'

type SignupState = {
	step: 1 | 2 | 3 | 4

	email: string
	password: string

	name: string
	year: string
	month: string
	day: string
	gender: string

	marketingConsent: boolean
	sharingConsent: boolean

	otp: string

	update: (data: Partial<SignupState>) => void
	reset: () => void
}

export const useSignup = create<SignupState>((set) => ({
	step: 1,

	email: '',
	password: '',

	name: '',
	year: '',
	month: '',
	day: '',
	gender: '',

	marketingConsent: false,
	sharingConsent: false,

	otp: '',

	update: (data) =>
		set((state) => ({
			...state,
			...data,
		})),

	reset: () =>
		set({
			step: 1,
			email: '',
			password: '',
			name: '',
			year: '',
			month: '',
			day: '',
			gender: '',
			marketingConsent: false,
			sharingConsent: false,
			otp: '',
		}),
}))
