import axios from 'axios'
import { setupCache } from 'axios-cache-interceptor'

const api = setupCache(
	axios.create({
		baseURL: process.env.NEXT_PUBLIC_API_BASE_URL,
	})
)

async function invalidateTags(tags: Array<string>) {
	const tagsToResolve = tags.map((tag) => api.storage.remove(tag))

	await Promise.all(tagsToResolve)
}

export const Api = Object.assign(api, {
	invalidateTags,
})
