import { queryClient } from '@/core/infra/query-client.ts';
import { HeroUIProvider, ToastProvider } from '@heroui/react';
import { RiLoader2Fill } from '@remixicon/react';
import { QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider, createRouter } from '@tanstack/react-router';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { useGetMeQuery } from './app/identity/model/queries/use-get-me-query.ts';
import { routeTree } from './routeTree.gen.ts';
import './index.css';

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
    return (
      <div className="fixed inset-0 flex h-screen w-full items-center justify-center bg-auto">
        <RiLoader2Fill
          className="size-10 shrink-0 animate-spin text-neutral-300"
          aria-hidden="true"
        />
      </div>
    );
  }

  return (
    <HeroUIProvider>
      <ToastProvider />
      <RouterProvider router={router} context={{ user }} />
    </HeroUIProvider>
  );
}

// biome-ignore lint/style/noNonNullAssertion: <explanation>
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <Entry />
    </QueryClientProvider>
  </StrictMode>,
);
