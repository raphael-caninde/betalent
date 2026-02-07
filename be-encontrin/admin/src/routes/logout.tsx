import { queryClient } from '@/core/infra/query-client';
import { storage } from '@/core/infra/storage';
import { Loading } from '@/core/ui/loading';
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
    navigate({ to: '/entrar', replace: true });
  }, [navigate]);
  return (
    <div className="flex h-screen w-full items-center justify-center">
      <Loading />
    </div>
  );
}
