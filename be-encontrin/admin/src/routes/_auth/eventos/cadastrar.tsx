import { CreateEvent } from '@/app/events/ui/create-event';
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/_auth/eventos/cadastrar')({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <>
      <CreateEvent />
    </>
  );
}
