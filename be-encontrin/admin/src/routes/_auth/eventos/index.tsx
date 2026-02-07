import { PageEvents } from '@/app/events/ui/page-events';
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/_auth/eventos/')({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <>
      <PageEvents />
    </>
  );
}
