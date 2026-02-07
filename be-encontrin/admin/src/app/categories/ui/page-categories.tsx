import { columnsCategories } from '@/core/constants/columns-table-categories';
import { SvgPreview } from '@/core/ui/svg-preview';
import {
  BreadcrumbItem,
  Breadcrumbs,
  Button,
  Link,
  Pagination,
  Spinner,
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
  Tooltip,
  useDisclosure,
} from '@heroui/react';
import { useNavigate } from '@tanstack/react-router';
import { Eye, House, Trash2 } from 'lucide-react';
import { useState } from 'react';
import type { CategoryItem } from '../model/interfaces/category-interace';
import { useListCategories } from '../model/queries/use-list-categories';
import { ModalDeleteCategory } from './modal-delete-category';

export function PageCategories() {
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedCategory, setSelectedCategory] = useState<
    CategoryItem | undefined
  >(undefined);

  const navigate = useNavigate();

  const { data: categories, isLoading } = useListCategories({
    page: currentPage,
  });

  const { isOpen, onOpen, onOpenChange } = useDisclosure();

  const handleOpenDelete = (category: CategoryItem) => {
    setSelectedCategory(category);
    onOpen();
  };

  const loadingState = isLoading ? 'loading' : 'idle';

  return (
    <main className="flex flex-col">
      <section className="mb-7">
        <div className="mb-5">
          <Breadcrumbs>
            <BreadcrumbItem onPress={() => navigate({ to: '/eventos' })}>
              <House className="size-5 text-black-0" />
            </BreadcrumbItem>
            <BreadcrumbItem>Categorias</BreadcrumbItem>
          </Breadcrumbs>
        </div>

        <div className="flex items-center justify-end gap-2">
          <Button
            color="primary"
            size="lg"
            onPress={() => navigate({ to: '/categorias/cadastrar' })}
          >
            Cadastrar categoria
          </Button>
        </div>
      </section>

      <section className="flex">
        <Table
          aria-label="Tabela de categorias"
          isStriped
          classNames={{
            th: 'bg-blue-secondary text-white',
          }}
          bottomContent={
            <div className="flex w-full justify-center">
              <Pagination
                variant="bordered"
                showControls
                boundaries={2}
                page={categories?.pagination.currentPage}
                total={categories?.pagination.totalPages ?? 1}
                onChange={(page) => {
                  setCurrentPage(page);
                }}
                classNames={{
                  cursor: 'bg-blue-secondary text-white',
                  base: 'cursor-pointer',
                }}
              />
            </div>
          }
        >
          <TableHeader>
            {columnsCategories.map((column) => (
              <TableColumn key={column}>{column}</TableColumn>
            ))}
          </TableHeader>

          <TableBody
            loadingState={loadingState}
            loadingContent={<Spinner />}
            emptyContent={'Nenhuma categoria encontrado.'}
          >
            {(categories?.data ?? []).map((category) => (
              <TableRow key={category.id} className="">
                <TableCell>{category.title}</TableCell>
                <TableCell>
                  <SvgPreview svgString={category.icon} className="size-8" />
                </TableCell>

                <TableCell>
                  <div className="flex items-center">
                    <Tooltip content="Detalhes">
                      <Link
                        onPress={() =>
                          navigate({
                            to: `/categorias/detalhes/${category.id}`,
                          })
                        }
                      >
                        <Eye className="size-5 cursor-pointer text-black-0" />
                      </Link>
                    </Tooltip>

                    <Button
                      isIconOnly
                      onPress={() => handleOpenDelete(category)}
                      className="h-auto bg-transparent"
                    >
                      <Trash2 className="size-5 cursor-pointer text-danger" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </section>
      {selectedCategory && (
        <ModalDeleteCategory
          open={isOpen}
          category={selectedCategory}
          onOpenChange={onOpenChange}
        />
      )}
    </main>
  );
}
