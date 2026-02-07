export function clearPhoneNumber(phone: string) {
	const phoneClear = phone.replace(/\D/g, '')

	return phoneClear
}
