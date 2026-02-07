import { CreateCategory } from '@/app/categories/ui/create-category';
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/_auth/categorias/cadastrar')({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <>
      <CreateCategory />
    </>
  );
}
