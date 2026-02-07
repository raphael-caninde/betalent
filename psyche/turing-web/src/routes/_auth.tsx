import { storage } from '@/core/infra/storage';
import { Outlet, createFileRoute, redirect } from '@tanstack/react-router';

export const Route = createFileRoute('/_auth')({
  beforeLoad: ({ context, location }) => {
    const hasToken = storage.getItem('token');

    if (!context.user || !hasToken) {
      throw redirect({
        to: '/welcome',
        search: {
          redirect: location.href,
        },
      });
    }
  },

  component: () => <Outlet />,
});
