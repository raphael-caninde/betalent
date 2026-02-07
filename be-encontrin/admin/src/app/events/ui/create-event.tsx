import { BreadcrumbItem, Breadcrumbs, addToast } from '@heroui/react';
import { useNavigate } from '@tanstack/react-router';
import { AxiosError } from 'axios';
import { House } from 'lucide-react';
// import { useEffect } from 'react';
import { useCreateEvent } from '../model/mutations/use-create-event';
import type { EventSchema } from '../model/schemas/eventSchemas';
import { EventForm } from './event-form';

export function CreateEvent() {
  const navigate = useNavigate();

  const { mutate: createEvent } = useCreateEvent();

  const handleSubmit = (data: EventSchema) => {
    createEvent(data, {
      onSuccess: () => {
        addToast({
          color: 'success',
          severity: 'success',
          title: 'Sucesso!',
          description: 'Evento cadastrado.',
        });
        // reset();
        navigate({ to: '/eventos' });
      },
      onError: (error) => {
        if (error instanceof AxiosError) {
          addToast({
            color: 'danger',
            severity: 'danger',
            title: 'Oops',
            description: 'Erro ao cadastrar evento!',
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
    });
  };

  // useEffect(() => {
  //   navigator.geolocation.getCurrentPosition((position) => {
  //     const { latitude, longitude } = position.coords;
  //   });
  // }, []);

  return (
    <main className="flex flex-col">
      <section className="mb-7">
        <div className="mb-5">
          <Breadcrumbs>
            <BreadcrumbItem onPress={() => navigate({ to: '/eventos' })}>
              <House className="size-5 text-black-0" />
            </BreadcrumbItem>
            <BreadcrumbItem onPress={() => navigate({ to: '/eventos' })}>
              Eventos
            </BreadcrumbItem>
            <BreadcrumbItem>Cadastrar</BreadcrumbItem>
          </Breadcrumbs>
        </div>
      </section>

      <section className="flex w-full flex-col items-center gap-8">
        <div className="w-full max-w-[1000px]">
          <h1 className="font-semibold text-2xl text-black-0">
            Cadastrar evento
          </h1>
        </div>

        <EventForm onSubmit={handleSubmit} />
      </section>
    </main>
  );
}
