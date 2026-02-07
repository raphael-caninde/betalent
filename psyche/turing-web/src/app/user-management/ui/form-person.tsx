import { Button } from '@/core/ui/button';
import { DialogClose } from '@/core/ui/dialog';
import { Input } from '@/core/ui/input';
import { Label } from '@/core/ui/label';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/core/ui/select';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { z } from 'zod';
import type { IOrgUser } from '../model/interfaces/users-organizations';
import { useGetGroupsOrganizations } from '../model/queries/use-get-groups-organizations';
import {
  type PersonFormData,
  personSchema,
} from '../model/schemas/person-schemas';

interface FormPersonProps {
  mode: 'create' | 'edit';
  dataUser?: IOrgUser;
  onSubmit: (data: PersonFormData) => void;
}

export function FormPerson({ mode, onSubmit, dataUser }: FormPersonProps) {
  const { t } = useTranslation();

  const { data: groupsOrganizations } = useGetGroupsOrganizations();

  const {
    register,
    handleSubmit,
    control,
    watch,
    formState: { errors },
  } = useForm<z.infer<typeof personSchema>>({
    resolver: zodResolver(personSchema),
    shouldFocusError: false,
    defaultValues: {
      fullName: dataUser?.name ?? '',
      email: dataUser?.email ?? '',
      roles: dataUser?.group.id ?? '',
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="flex w-full flex-col gap-4 pb-6">
        <div className="flex w-full flex-col gap-2">
          <Label>{t('userManagement.forms.fullName')}</Label>
          <Input
            enablePlaceholderAnimation={false}
            type="text"
            id="fullName"
            disabled={mode === 'edit'}
            placeholder={
              !watch('fullName')
                ? t('userManagement.forms.placeholderFullName')
                : ''
            }
            {...register('fullName')}
          />
          {errors.fullName && (
            <span className="pl-2 font-jakarta font-normal text-danger-main text-xs leading-[100%] tracking-[0.4px]">
              {t(errors.fullName.message as keyof typeof t)}
            </span>
          )}
        </div>

        <div className="flex w-full flex-col gap-2">
          <Label>{t('userManagement.forms.email')}</Label>
          <Input
            enablePlaceholderAnimation={false}
            type="text"
            id="email"
            disabled={mode === 'edit'}
            placeholder={
              !watch('email') ? t('userManagement.forms.placeholderEmail') : ''
            }
            {...register('email')}
          />
          {errors.email && (
            <span className="pl-2 font-jakarta font-normal text-danger-main text-xs leading-[100%] tracking-[0.4px]">
              {t(errors.email.message as keyof typeof t)}
            </span>
          )}
        </div>

        <div className="flex w-full flex-col gap-2">
          <Label>{t('userManagement.forms.rules')}</Label>
          <Controller
            name="roles"
            control={control}
            render={({ field }) => (
              <Select onValueChange={field.onChange} value={field.value}>
                <SelectTrigger className="w-full">
                  <SelectValue
                    placeholder={t('userManagement.forms.placeholderRules')}
                  />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {groupsOrganizations?.map((group) => (
                      <SelectItem key={group.id} value={group.id}>
                        {group.name}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            )}
          />
          {errors.roles && (
            <span className="pl-2 font-jakarta font-normal text-danger-main text-xs leading-[100%] tracking-[0.4px]">
              {t(errors.roles.message as keyof typeof t)}
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center justify-end gap-2">
        <DialogClose className="rounded-lg px-6 py-2">
          {t('userManagement.cancel')}
        </DialogClose>

        <Button className="rounded-lg px-6 py-2">
          {t('userManagement.savePeople')}
        </Button>
      </div>
    </form>
  );
}
