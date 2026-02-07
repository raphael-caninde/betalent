import {
  Button,
  Modal,
  ModalContent,
  ModalFooter,
  ModalHeader,
  addToast,
} from '@heroui/react';
import { AxiosError } from 'axios';
import type { EventItem } from '../model/interfaces/event-interfaces';
import { useRemoveEvent } from '../model/mutations/use-remove-event';

interface ModalDeleteEventProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  event: EventItem;
}

export function ModalDeleteEvent({
  open,
  onOpenChange,
  event,
}: ModalDeleteEventProps) {
  const { mutateAsync: removeEvent } = useRemoveEvent();

  async function handleDeleteEvent() {
    try {
      await removeEvent(event.id);
      onOpenChange(false);
      addToast({
        color: 'success',
        severity: 'success',
        title: 'Sucesso!',
        description: 'Evento deletado.',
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
              Deseja remover o evento {event?.title} ?
            </ModalHeader>
            <ModalFooter>
              <Button color="danger" onPress={onClose}>
                Cancelar
              </Button>
              <Button color="primary" onPress={handleDeleteEvent}>
                Confirmar
              </Button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
}
