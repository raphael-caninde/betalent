import type { IdentityUser } from '@/app/identity/model/identity-user';
import { Outlet, createRootRouteWithContext } from '@tanstack/react-router';

interface Context {
  user?: IdentityUser;
}

export const Route = createRootRouteWithContext<Context>()({
  component: RootComponent,
});

function RootComponent() {
  return <Outlet />;
}
