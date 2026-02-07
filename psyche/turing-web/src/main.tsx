import { queryClient } from '@/core/infra/query-client.ts';
import { QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider, createRouter } from '@tanstack/react-router';
import { ThemeProvider } from 'next-themes';
import { PostHogProvider } from 'posthog-js/react';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { useGetMeQuery } from './app/identity/model/queries/use-get-me-query.ts';
import { postHogConfig } from './core/lib/posthog/posthog.ts';
import { Offline } from './core/ui/offline.tsx';
import { Toaster } from './core/ui/toast/toaster.tsx';
import { routeTree } from './routeTree.gen.ts';
import './core/lib/i18n';
import './index.css';
import { Loading } from './core/ui/loading.tsx';

const POSTHOG_KEY = import.meta.env.VITE_PUBLIC_POSTHOG_KEY;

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

  if (isLoading) {
    return <Loading />;
  }

  return (
    <>
      <RouterProvider router={router} context={{ user }} />
    </>
  );
}

// biome-ignore lint/style/noNonNullAssertion: <explanation>
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PostHogProvider apiKey={POSTHOG_KEY} options={postHogConfig}>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider
          defaultTheme="dark"
          enableSystem={false}
          disableTransitionOnChange
          attribute="class"
        >
          <Entry />
          <Toaster />
          <Offline />
        </ThemeProvider>
      </QueryClientProvider>
    </PostHogProvider>
  </StrictMode>,
);
