import '@/index.css';
import { RiLoader2Fill } from '@remixicon/react';
import { QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider, createRouter } from '@tanstack/react-router';
import { ThemeProvider } from 'next-themes';
import { StrictMode } from 'react';
import ReactDOM from 'react-dom/client';
import { Toaster } from 'ui/toast/toaster.tsx';
import { useGetMeQuery } from './app/identity/model/queries/use-get-me-query';
import { queryClient } from './core/infra/query-client';
import { routeTree } from './routeTree.gen';
import './core/lib/i18n';

const router = createRouter({
	routeTree,
	context: {
		user: undefined,
	},
});

declare module '@tanstack/react-router' {
	interface Register {
		router: typeof router;
	}
}

export function Entry() {
	const { data: user, isLoading } = useGetMeQuery();
	return (
		<>
			{isLoading && (
				<div className="fixed inset-0 flex h-screen w-full items-center justify-center bg-auto">
					<RiLoader2Fill
						className="size-10 shrink-0 animate-spin text-neutral-400"
						aria-hidden="true"
					/>
				</div>
			)}
			<RouterProvider router={router} context={{ user }} />
		</>
	);
}

// biome-ignore lint/style/noNonNullAssertion: elemento root
const rootElement = document.getElementById('root')!;
if (!rootElement.innerHTML) {
	const root = ReactDOM.createRoot(rootElement);
	root.render(
		<StrictMode>
			<QueryClientProvider client={queryClient}>
				<ThemeProvider
					defaultTheme="system"
					disableTransitionOnChange
					attribute="class"
				>
					<Toaster />
					<Entry />
				</ThemeProvider>
			</QueryClientProvider>
		</StrictMode>,
	);
}
