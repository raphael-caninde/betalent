import { Button } from '@/core/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@/core/ui/dialog';
import { Trash } from '@/core/ui/icons/trash';
import { useTranslation } from 'react-i18next';
import type { IOrgUser } from '../model/interfaces/users-organizations';
import { useDeleteUserOrganization } from '../model/mutations/use-delete-user-organization';

interface ModalDeletePersonProps {
  user: IOrgUser;
}

export function ModalDeletePerson({ user }: ModalDeletePersonProps) {
  const { t } = useTranslation();

  const { mutate: deleteUser } = useDeleteUserOrganization();

  function handleDeleteUser() {
    deleteUser(user.orgUserId);
  }

  return (
    <Dialog>
      <DialogTrigger className="border-none p-0 hover:bg-transparent">
        <Trash className="size-4 cursor-pointer text-neutral-100" />
      </DialogTrigger>
      <DialogContent className="max-w-[600px] border-none">
        <div className="flex flex-col items-center justify-center gap-2.5">
          <DialogTitle className="mb-0 whitespace-pre-line font-semibold text-3xl text-white">
            {t('userManagement.modalDeletePerson.title')}
          </DialogTitle>
          <DialogDescription className="font-normal text-neutral-300 text-sm">
            {t('userManagement.modalDeletePerson.description', {
              user: user.name,
            })}
          </DialogDescription>
        </div>

        <div className="flex items-center justify-center gap-4">
          <DialogClose className="flex-1 rounded-lg px-6 py-2">
            {t('userManagement.cancel')}
          </DialogClose>

          <Button
            onClick={handleDeleteUser}
            className="flex-1 rounded-lg px-6 py-2"
          >
            {t('userManagement.modalDeletePerson.deleteUser')}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
