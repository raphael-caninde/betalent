import { Loading } from '@/core/ui/loading';
import { BreadcrumbItem, Breadcrumbs, addToast } from '@heroui/react';
import { useNavigate, useParams } from '@tanstack/react-router';
import { AxiosError } from 'axios';
import { House } from 'lucide-react';
import { useDeleteCategory } from '../model/mutations/use-delete-category';
import { useUpdateCategory } from '../model/mutations/use-update-category';
import { useGetCategoryById } from '../model/queries/use-get-category-by-id';
import type { CategorySchema } from '../model/schemas/category-schema';
import { FormEvent } from './form-category';

export function CategoryDetails() {
  const { id } = useParams({ from: '/_auth/categorias/detalhes/$id' });
  const navigate = useNavigate();

  const { data, isLoading } = useGetCategoryById(id);
  const category = data;

  const { mutate: updateCategory } = useUpdateCategory();
  const { mutateAsync: deleteCategory } = useDeleteCategory();

  function handleUpdateCategory(data: CategorySchema) {
    updateCategory(data, {
      onSuccess: () => {
        addToast({
          color: 'success',
          severity: 'success',
          title: 'Sucesso!',
          description: 'Categoria editada.',
        });
        navigate({ to: '/categorias' });
      },
      onError: (error) => {
        if (error instanceof AxiosError) {
          addToast({
            color: 'danger',
            severity: 'danger',
            title: 'Oops',
            description: 'Erro ao atualizar categoria!',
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

  async function handleDeleteCategory() {
    try {
      await deleteCategory(id);

      addToast({
        color: 'success',
        severity: 'success',
        title: 'Sucesso!',
        description: 'Categoria deletada.',
      });

      navigate({ to: '/categorias' });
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
            <BreadcrumbItem>Detalhes</BreadcrumbItem>
          </Breadcrumbs>
        </div>
      </section>

      <section className="flex w-full flex-col items-center gap-8">
        <div className="w-full max-w-[1000px]">
          <h1 className="font-semibold text-2xl text-black-0">
            Detalhes da Categoria
          </h1>
        </div>

        <FormEvent
          onSubmit={handleUpdateCategory}
          initialData={category}
          onDelete={handleDeleteCategory}
        />
      </section>
    </main>
  );
}
