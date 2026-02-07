import { CategoryDetails } from '@/app/categories/ui/category-details';
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/_auth/categorias/detalhes/$id')({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <>
      <CategoryDetails />
    </>
  );
}
