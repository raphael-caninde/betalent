import { OperationsInsights } from '@/app/operations/ui/operations-insights';
import { createLazyFileRoute } from '@tanstack/react-router';

export const Route = createLazyFileRoute(
  '/_auth/_global-layout/_operations/operations/insights',
)({
  component: RouteComponent,
});

function RouteComponent() {
  return <OperationsInsights />;
}
