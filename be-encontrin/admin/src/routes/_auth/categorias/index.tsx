import { PageCategories } from '@/app/categories/ui/page-categories';
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/_auth/categorias/')({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <>
      <PageCategories />
    </>
  );
}
