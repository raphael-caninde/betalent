import { EventDetails } from '@/app/events/ui/event-details';
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/_auth/eventos/detalhes/$id')({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <>
      <EventDetails />
    </>
  );
}
