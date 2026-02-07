import { queryClient } from '@/core/infra/query-client';
import { storage } from '@/core/infra/storage';
import { RiLoader2Fill } from '@remixicon/react';
import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useEffect } from 'react';

export const Route = createFileRoute('/logout')({
  component: RouteComponent,
});

function RouteComponent() {
  const navigate = useNavigate();
  useEffect(() => {
    storage.removeItem('token');
    queryClient.removeQueries();
    navigate({ to: '/login', replace: true });
  }, [navigate]);
  return (
    <div className="flex h-screen w-full items-center justify-center">
      <RiLoader2Fill
        className="size-10 shrink-0 animate-spin text-neutral-300"
        aria-hidden="true"
      />
    </div>
  );
}
