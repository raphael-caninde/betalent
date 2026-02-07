import axios from 'axios';
import type { buildStorage } from './storage';

export function restClientBuilder(
	baseUrl: string,
	{
		subdomain,
		storage,
	}: {
		subdomain?: string;
		storage: ReturnType<typeof buildStorage>;
	},
) {
	const restClient = axios.create({
		baseURL: baseUrl.replace('api', subdomain ?? 'api'),
	});
	restClient.interceptors.request.use((config) => {
		const token = storage.getItem('token');
		if (token) {
			config.headers.Authorization = `Bearer ${token}`;
		}
		return config;
	});
	return restClient;
}
