import { useGetMeQuery } from '@/app/identity/model/queries/use-get-me-query';
import { storage } from '@/core/infra/storage';
import { RiLoader2Fill } from '@remixicon/react';
import { Outlet, createFileRoute, useNavigate } from '@tanstack/react-router';
import { useEffect } from 'react';

export const Route = createFileRoute('/_unauth')({
  component: () => {
    const { data } = useGetMeQuery();
    const navigate = useNavigate();

    useEffect(() => {
      if (data) {
        navigate({
          to: (location.search as { redirect?: string })?.redirect ?? '/',
        });
      }
    }, [data, navigate]);

    if (data || storage.getItem('token'))
      return (
        <div className="fixed inset-0 flex h-screen w-full items-center justify-center bg-auto">
          <RiLoader2Fill
            className="size-10 shrink-0 animate-spin text-neutral-300"
            aria-hidden="true"
          />
        </div>
      );

    return <Outlet />;
  },
});
