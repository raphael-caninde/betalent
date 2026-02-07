import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from '@/core/ui/dialog';
import { Close } from '@/core/ui/icons/close';
import { Edit } from '@/core/ui/icons/edit';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { IOrgUser } from '../model/interfaces/users-organizations';
import { useUpdateUserOrganization } from '../model/mutations/use-update-user-organization';
import type { PersonFormData } from '../model/schemas/person-schemas';
import { FormPerson } from './form-person';

interface ModalEditPersonProps {
  user: IOrgUser;
}

export function ModalEditPerson({ user }: ModalEditPersonProps) {
  const { t } = useTranslation();
  const [openModal, setOpenModal] = useState(false);

  const { mutate: updateUser } = useUpdateUserOrganization();

  function handleUpdateUserOrganization(data: PersonFormData) {
    updateUser(
      {
        orgUserId: user.orgUserId,
        groupId: data.roles,
      },
      {
        onSuccess: () => {
          setOpenModal(false);
        },
      },
    );
  }

  return (
    <Dialog open={openModal} onOpenChange={setOpenModal}>
      <DialogTrigger className="border-none p-0 hover:bg-transparent">
        <Edit className="size-4 cursor-pointer text-neutral-100" />
      </DialogTrigger>
      <DialogContent className="max-w-[900px] bg-neutral-950">
        <div className="flex items-center justify-between pb-6">
          <DialogTitle className="mb-0 font-semibold text-3xl text-white">
            {t('userManagement.modalEditPerson.editPeople')}
          </DialogTitle>
          <DialogClose className="border-none p-0 hover:bg-transparent">
            <Close className="size-5 text-neutral-0" />
          </DialogClose>
        </div>

        <FormPerson
          mode="edit"
          onSubmit={handleUpdateUserOrganization}
          dataUser={user}
        />
      </DialogContent>
    </Dialog>
  );
}
