export default function reduceToQueryString(
	object: Record<
		string,
		string | number | undefined | Array<string> | Array<number> | boolean
	>
) {
	return Object.keys(object)
		.map((key) => {
			const value = object[key]

			if (Array.isArray(value)) {
				return value.map((v) => `${key}[]=${encodeURIComponent(v)}`).join('&')
			}

			return `${key}=${encodeURIComponent(value || '')}`
		})
		.filter(Boolean)
		.join('&')
}
