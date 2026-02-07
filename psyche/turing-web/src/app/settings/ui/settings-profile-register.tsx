import { useGetMeQuery } from '@/app/identity/model/queries/use-get-me-query';
import { Button } from '@/core/ui/button';
import { Card, CardTitle } from '@/core/ui/card';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@/core/ui/dialog';
import { Input } from '@/core/ui/input';
import { Label } from '@/core/ui/label';
import { ValidationError } from '@/core/ui/validation-error';
import { zodResolver } from '@hookform/resolvers/zod';
import { format, useMask } from '@react-input/mask';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useDeleteAccount } from '../model/mutations/use-delete-account';
import { useUpdatePassword } from '../model/mutations/use-update-password';
import { useUpdateUser } from '../model/mutations/use-update-user';
import {
  type ChangePasswordSchema,
  type ProfileRegisterSchema,
  changePasswordSchema,
  profileFormSchema,
} from '../model/schemas/profile-register-schema';

export function SettingsProfileRegister() {
  const [isOpenDeleteAccount, setIsOpenDeleteAccount] = useState(false);

  const { t } = useTranslation();

  const { data: profile } = useGetMeQuery();

  const { mutate: updateUser } = useUpdateUser();
  const { mutate: deleteAccount } = useDeleteAccount();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ProfileRegisterSchema>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      fullName: profile?.fullName,
      email: profile?.email,
      phone: format(profile?.phone ?? '', {
        mask: '(__) _____-____',
        replacement: { _: /\d/ },
      }),
    },
  });

  const inputPhoneMask = useMask({
    mask: '(__) _____-____',
    replacement: { _: /\d/ },
  }) as React.RefObject<HTMLInputElement | null>;

  const { ref: registerRef, ...registerRest } = register('phone');

  function onSubmit(data: ProfileRegisterSchema) {
    const nameParts = data.fullName.trim().split(/\s+/);
    const firstName = nameParts[0] || '';
    const lastName = nameParts.slice(1).join(' ') || '';

    updateUser({
      // biome-ignore lint/style/noNonNullAssertion: There will always be an ID as it comes with the user login.
      id: profile!.id,
      firstName,
      lastName,
      email: data.email,
      phone: data.phone,
    });
  }

  function handleDeleteAccount(id: string) {
    deleteAccount({ id });
  }

  return (
    <>
      <Card className="w-full">
        <CardTitle className="pb-8">{t('settings.profile.title')}</CardTitle>
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <div className="row g-0 flex flex-col gap-2">
            <Label htmlFor="fullName" className="col">
              {t('settings.profile.register.nameInput.label')}
            </Label>
            <Input
              enabledSimplePlaceholder
              enablePlaceholderAnimation={false}
              id="name"
              placeholder={t('settings.profile.register.nameInput.placeholder')}
              {...register('fullName')}
              hasError={!!errors.fullName}
              className="col"
            />
            {errors.fullName && (
              <ValidationError>{errors.fullName.message}</ValidationError>
            )}
          </div>

          <div className="row g-3 flex">
            <div className="col-5 flex w-full flex-col gap-2">
              <Label htmlFor="email">
                {t('settings.profile.register.emailInput.label')}
              </Label>
              <Input
                enabledSimplePlaceholder
                enablePlaceholderAnimation={false}
                id="email"
                placeholder={t(
                  'settings.profile.register.emailInput.placeholder',
                )}
                {...register('email')}
                hasError={!!errors.email}
                disabled //Desabilitado até segunda ordem
              />
              {errors.email && (
                <ValidationError>{errors.email.message}</ValidationError>
              )}
            </div>
            <div className="col-5 flex w-full flex-col gap-2">
              <Label htmlFor="password">
                {t('settings.profile.register.passwordInput.label')}
              </Label>
              <Input
                enabledSimplePlaceholder
                enablePlaceholderAnimation={false}
                id="password"
                placeholder={t(
                  'settings.profile.register.passwordInput.placeholder',
                )}
                disabled
              />
            </div>
            <div className="col-2 self-end">
              <ChangePasswordDialog />
            </div>
          </div>

          <div className="col flex flex-col gap-2">
            <Label htmlFor="phone">
              {t('settings.profile.register.phoneInput.label')}
            </Label>
            <Input
              enabledSimplePlaceholder
              ref={(e) => {
                inputPhoneMask.current = e;
                registerRef(e);
              }}
              {...registerRest}
              enablePlaceholderAnimation={false}
              id="phone"
              placeholder={t(
                'settings.profile.register.phoneInput.placeholder',
              )}
              hasError={!!errors.phone}
            />
            {errors.phone && (
              <ValidationError>{errors.phone.message}</ValidationError>
            )}
          </div>

          <div className="row g-0 flex w-full justify-end gap-4 text-end">
            <Button
              type="button"
              onClick={() => setIsOpenDeleteAccount(true)}
              variant="secondary"
              className="col-1 h-10 min-w-22 rounded-lg"
              disabled // Desabilitado até segunda ordem
            >
              {t('settings.profile.deleteAccount.title')}
            </Button>
            <Button
              variant="primary"
              className="col-1 h-10 min-w-22 rounded-lg"
              disabled={!profile?.id}
            >
              {t('settings.profile.register.registerButton')}
            </Button>
          </div>
        </form>
      </Card>

      <Dialog open={isOpenDeleteAccount}>
        <DialogContent className="max-w-[600px]">
          <DialogTitle className="mb-1.5 font-semibold text-3xl text-neutral-100 leading-10">
            {t('settings.profile.deleteAccount.title')}
          </DialogTitle>
          <DialogDescription className="mb-11.5 font-jakarta text-neutral-300 text-sm leading-6">
            {t('settings.profile.deleteAccount.description')}
          </DialogDescription>
          <div className="flex h-10 gap-4">
            <Button
              onClick={() => setIsOpenDeleteAccount(false)}
              variant="secondary"
              className="w-full rounded-lg px-6"
            >
              {t('settings.profile.deleteAccount.cancelButton')}
            </Button>
            <Button
              onClick={() => handleDeleteAccount(profile?.id as string)}
              variant="primary"
              className="w-full rounded-lg px-6"
            >
              {t('settings.profile.deleteAccount.title')}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

function ChangePasswordDialog() {
  const { t } = useTranslation();

  const { mutate: updatePassword } = useUpdatePassword();

  const [isChangePasswordModal, setIsChangePasswordModal] = useState(false);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ChangePasswordSchema>({
    resolver: zodResolver(changePasswordSchema),
    mode: 'onChange',
  });

  function onSubmitPassword({
    currentPassword,
    newPassword,
  }: ChangePasswordSchema) {
    updatePassword(
      {
        currentPassword,
        newPassword,
      },
      {
        onSuccess: () => {
          setIsChangePasswordModal(false);
          setIsConfirmModalOpen(true);
          reset();
        },
      },
    );
  }

  return (
    <>
      <Dialog
        open={isChangePasswordModal}
        onOpenChange={setIsChangePasswordModal}
      >
        <DialogTrigger className="w-full">
          {t('settings.profile.register.changePasswordButton')}
        </DialogTrigger>
        <DialogContent className="w-[90%] bg-neutral-800 md:w-4/5 lg:w-1/2 2xl:w-1/3">
          <DialogTitle className="mb-6 w-full text-start font-semibold text-3xl">
            {t('settings.profile.changePassword.title')}
          </DialogTitle>
          <form className="row g-0 flex w-full flex-col gap-4">
            <div className="col flex w-full flex-col gap-2">
              <Label htmlFor="currentPassword">
                {t('settings.profile.changePassword.currentPassword.label')}
              </Label>
              <Input
                enablePlaceholderAnimation={false}
                type="password"
                id="currentPassword"
                placeholder={t(
                  'settings.profile.changePassword.currentPassword.placeholder',
                )}
                hasError={!!errors.currentPassword}
                {...register('currentPassword')}
              />
              {errors.currentPassword && (
                <ValidationError>
                  {errors.currentPassword.message}
                </ValidationError>
              )}
            </div>
            <div className="col flex w-full flex-col gap-2">
              <Label htmlFor="newPassword">
                {t('settings.profile.changePassword.newPassword.label')}
              </Label>
              <Input
                enablePlaceholderAnimation={false}
                type="password"
                id="newPassword"
                placeholder={t(
                  'settings.profile.changePassword.newPassword.placeholder',
                )}
                hasError={!!errors.newPassword}
                {...register('newPassword')}
              />
              {errors.newPassword && (
                <ValidationError>{errors.newPassword.message}</ValidationError>
              )}
            </div>
            <div className="col flex w-full flex-col gap-2">
              <Label htmlFor="confirmPassword">
                {t('settings.profile.changePassword.confirmPassword.label')}
              </Label>

              <Input
                enablePlaceholderAnimation={false}
                type="password"
                id="confirmPassword"
                placeholder={t(
                  'settings.profile.changePassword.confirmPassword.placeholder',
                )}
                hasError={!!errors.confirmPassword}
                {...register('confirmPassword')}
              />
              {errors.confirmPassword && (
                <ValidationError>
                  {errors.confirmPassword.message}
                </ValidationError>
              )}
            </div>
            <div className="col mt-6 flex h-10 w-full justify-end gap-2 self-end ">
              <DialogClose onClick={() => reset()} className="rounded-lg">
                {t('settings.profile.changePassword.cancelButton')}
              </DialogClose>
              <Button
                onClick={handleSubmit(onSubmitPassword)}
                variant="primary"
                type="button"
                className="rounded-lg px-6 "
              >
                {t('settings.profile.changePassword.submitPasswordButton')}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={isConfirmModalOpen}>
        <DialogContent className="max-w-[600px]">
          <DialogTitle className="mb-1.5 font-semibold text-3xl text-neutral-100 leading-10">
            {t('settings.profile.changePassword.successModal.title')}
          </DialogTitle>
          <DialogDescription className="mb-11.5 font-jakarta text-neutral-300 text-sm leading-6">
            {t('settings.profile.changePassword.successModal.description')}
          </DialogDescription>
          <Button
            onClick={() => setIsConfirmModalOpen(false)}
            variant="primary"
            className="w-full rounded-xl px-6"
          >
            {t('settings.profile.changePassword.successModal.confirmButton')}
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}
