import { QueryClient, type QueryClientConfig } from '@tanstack/react-query';

export const queryClientBuilder = (config?: QueryClientConfig) =>
	new QueryClient({
		...config,
		defaultOptions: {
			...config?.defaultOptions,
			queries: {
				staleTime: 1000 * 60,
				refetchOnWindowFocus: false,
				...config?.defaultOptions?.queries,
			},
		},
	});
