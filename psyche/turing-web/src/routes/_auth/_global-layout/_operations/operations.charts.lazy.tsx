import { OperationsCharts } from '@/app/operations/ui/operations-charts';
import { createLazyFileRoute } from '@tanstack/react-router';

export const Route = createLazyFileRoute(
  '/_auth/_global-layout/_operations/operations/charts',
)({
  component: RouteComponent,
});

function RouteComponent() {
  return <OperationsCharts />;
}
