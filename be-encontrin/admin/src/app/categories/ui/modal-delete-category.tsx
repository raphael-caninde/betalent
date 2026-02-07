import {
  Button,
  Modal,
  ModalContent,
  ModalFooter,
  ModalHeader,
  addToast,
} from '@heroui/react';
import { AxiosError } from 'axios';
import type { CategoryItem } from '../model/interfaces/category-interace';
import { useDeleteCategory } from '../model/mutations/use-delete-category';

interface ModalDeleteCategoryProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  category: CategoryItem;
}

export function ModalDeleteCategory({
  open,
  onOpenChange,
  category,
}: ModalDeleteCategoryProps) {
  const { mutateAsync: deleteCategory } = useDeleteCategory();

  async function handleDeleteCategory() {
    try {
      await deleteCategory(category.id);
      onOpenChange(false);
      addToast({
        color: 'success',
        severity: 'success',
        title: 'Sucesso!',
        description: 'Categoria deletada.',
      });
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

  return (
    <Modal
      isOpen={open}
      onOpenChange={onOpenChange}
      classNames={{
        closeButton:
          'hover:bg-transparent active:bg-transparent cursor-pointer text-black-0',
      }}
    >
      <ModalContent>
        {(onClose) => (
          <>
            <ModalHeader className="pr-10 font-normal text-black-0 text-lg">
              Deseja remover a categoria {category?.title} ?
            </ModalHeader>
            <ModalFooter>
              <Button color="danger" onPress={onClose}>
                Cancelar
              </Button>
              <Button color="primary" onPress={handleDeleteCategory}>
                Confirmar
              </Button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
}
