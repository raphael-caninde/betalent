import { FarmMap } from '@/app/farm/ui/farm-map';
import { createLazyFileRoute } from '@tanstack/react-router';

export const Route = createLazyFileRoute(
  '/_auth/_global-layout/_operations/operations/maps',
)({
  component: RouteComponent,
});

function RouteComponent() {
  return <FarmMap />;
}
