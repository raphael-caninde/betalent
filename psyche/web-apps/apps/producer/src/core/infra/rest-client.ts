import { restClientBuilder } from 'shared/infra/rest-client.ts';
import { storage } from './storage';

export const restClient = restClientBuilder(import.meta.env.VITE_API_BASE_URL, {
	storage: storage,
});
