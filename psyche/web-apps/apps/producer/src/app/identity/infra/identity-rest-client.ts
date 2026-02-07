import { storage } from '@/core/infra/storage';
import { restClientBuilder } from 'shared/infra/rest-client.ts';

export const identityRestClient = restClientBuilder(
	import.meta.env.VITE_API_BASE_URL,
	{ subdomain: 'identity', storage: storage },
);
