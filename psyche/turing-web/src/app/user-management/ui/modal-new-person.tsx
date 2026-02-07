import { useGetMeQuery } from '@/app/identity/model/queries/use-get-me-query';
import { cx } from '@/core/lib/tailwind/tailwind-utils';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from '@/core/ui/dialog';
import { Close } from '@/core/ui/icons/close';
import { Plus } from '@/core/ui/icons/plus';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useCreateUserOrganization } from '../model/mutations/use-create-user-organization';
import type { PersonFormData } from '../model/schemas/person-schemas';
import { FormPerson } from './form-person';

interface NewPersonModalProps {
  buttonClassName?: string;
}

export function ModalNewPerson({ buttonClassName }: NewPersonModalProps) {
  const { t } = useTranslation();
  const [openModal, setOpenModal] = useState(false);

  const { data: user } = useGetMeQuery();

  const { mutate: createUser } = useCreateUserOrganization();

  function handleCreateUserOrganization(data: PersonFormData) {
    createUser(
      {
        name: data.fullName,
        email: data.email,
        groupId: data.roles,
        orgId: user?.organizations?.[0]?.id ?? '',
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
      <DialogTrigger
        variant="primary"
        className={cx(buttonClassName)}
        icon={<Plus className="size-4 text-neutral-800" />}
      >
        {t('userManagement.modalNewPerson.newPeople')}
      </DialogTrigger>
      <DialogContent className="max-w-[900px] bg-neutral-950">
        <div className="flex items-center justify-between pb-6">
          <DialogTitle className="mb-0 font-semibold text-3xl text-white">
            {t('userManagement.modalNewPerson.newPeople')}
          </DialogTitle>
          <DialogClose className="border-none p-0 hover:bg-transparent">
            <Close className="size-5 text-neutral-0" />
          </DialogClose>
        </div>

        <FormPerson mode="create" onSubmit={handleCreateUserOrganization} />
      </DialogContent>
    </Dialog>
  );
}
