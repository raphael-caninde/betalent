import { Loading } from '@/core/ui/loading';
import { BreadcrumbItem, Breadcrumbs, addToast } from '@heroui/react';
import { useNavigate, useParams } from '@tanstack/react-router';
import { AxiosError } from 'axios';
import { House } from 'lucide-react';
import { useRemoveEvent } from '../model/mutations/use-remove-event';
import { useUpdateEvent } from '../model/mutations/use-update-event';
import { useGetEventById } from '../model/queries/use-get-event-by-id';
import type { EventSchema } from '../model/schemas/eventSchemas';
import { EventForm } from './event-form';

export function EventDetails() {
  const { id } = useParams({ from: '/_auth/eventos/detalhes/$id' });
  const navigate = useNavigate();

  const { data, isLoading } = useGetEventById(id);
  const event = data;

  const { mutateAsync: deleteEvent } = useRemoveEvent();

  const { mutate: updateEvent } = useUpdateEvent();

  async function handleSubmitEvent(event: EventSchema) {
    updateEvent(
      { ...event, id },
      {
        onSuccess: () => {
          addToast({
            color: 'success',
            severity: 'success',
            title: 'Sucesso!',
            description: 'Evento editado.',
          });
          navigate({ to: '/eventos' });
        },
        onError: (error) => {
          if (error instanceof AxiosError) {
            addToast({
              color: 'danger',
              severity: 'danger',
              title: 'Oops',
              description: 'Erro ao atualizar evento!',
            });
            return;
          }
          addToast({
            color: 'danger',
            severity: 'danger',
            title: 'Oops',
            description: 'Ocorreu um erro desconhecido',
          });
        },
      },
    );
  }

  async function handleDeleteEvent() {
    try {
      await deleteEvent(id);

      addToast({
        color: 'success',
        severity: 'success',
        title: 'Sucesso!',
        description: 'Evento deletado.',
      });

      navigate({ to: '/eventos' });
    } catch (error) {
      if (error instanceof AxiosError) {
        addToast({
          color: 'danger',
          severity: 'danger',
          title: 'Oops',
          description: 'Ocorreu um erro desconhecido',
        });
        return;
      }
    }
  }

  if (isLoading) {
    return <Loading />;
  }

  return (
    <main>
      <section className="mb-7">
        <div className="mb-5">
          <Breadcrumbs>
            <BreadcrumbItem onPress={() => navigate({ to: '/eventos' })}>
              <House className="size-5 text-black-0" />
            </BreadcrumbItem>
            <BreadcrumbItem onPress={() => navigate({ to: '/eventos' })}>
              Eventos
            </BreadcrumbItem>
            <BreadcrumbItem>Detalhes</BreadcrumbItem>
          </Breadcrumbs>
        </div>
      </section>

      <section className="flex w-full flex-col items-center gap-8">
        <div className="w-full max-w-[1000px]">
          <h1 className="font-semibold text-2xl text-black-0">
            Detalhes do evento
          </h1>
        </div>

        <EventForm
          onSubmit={handleSubmitEvent}
          initialData={event}
          onDelete={handleDeleteEvent}
        />
      </section>
    </main>
  );
}
