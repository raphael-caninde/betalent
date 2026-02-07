import { BreadcrumbItem, Breadcrumbs, addToast } from '@heroui/react';
import { useNavigate } from '@tanstack/react-router';
import { AxiosError } from 'axios';
import { House } from 'lucide-react';
import { useCreateCategory } from '../model/mutations/use-create-category';
import type { CategorySchema } from '../model/schemas/category-schema';
import { FormEvent } from './form-category';

export function CreateCategory() {
  const navigate = useNavigate();

  const { mutate: createCategory } = useCreateCategory();

  function handleCreateCategory(data: CategorySchema) {
    createCategory(data, {
      onSuccess: () => {
        addToast({
          color: 'success',
          severity: 'success',
          title: 'Sucesso!',
          description: 'Categoria cadastrada.',
        });
        navigate({ to: '/categorias' });
      },
      onError: (error) => {
        if (error instanceof AxiosError) {
          addToast({
            color: 'danger',
            severity: 'danger',
            title: 'Oops',
            description: 'Erro ao cadastrar categoria!',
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
  }

  return (
    <main className="flex flex-col">
      <section className="mb-7">
        <div className="mb-5">
          <Breadcrumbs>
            <BreadcrumbItem onPress={() => navigate({ to: '/eventos' })}>
              <House className="size-5 text-black-0" />
            </BreadcrumbItem>
            <BreadcrumbItem onPress={() => navigate({ to: '/categorias' })}>
              Categorias
            </BreadcrumbItem>
            <BreadcrumbItem>Cadastrar</BreadcrumbItem>
          </Breadcrumbs>
        </div>
      </section>

      <section className="flex w-full flex-col items-center gap-8">
        <div className="w-full max-w-[1000px]">
          <h1 className="font-semibold text-2xl text-black-0">
            Cadastrar Categoria
          </h1>
        </div>

        <FormEvent onSubmit={handleCreateCategory} />
      </section>
    </main>
  );
}
