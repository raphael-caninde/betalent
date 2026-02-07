import { useCreateUserMutation } from '@/app/identity/model/mutations/use-create-user-mutation';
import { useLoginMutation } from '@/app/identity/model/mutations/use-login-mutation';
import { registerSchema } from '@/app/identity/model/schemas/auth-schemas';
import { cx } from '@/core/lib/tailwind/tailwind-utils';
import { AuthNavTabs } from '@/core/ui/auth-nav-tabs';
import { Button } from '@/core/ui/button';
import Checkbox from '@/core/ui/checkbox';
import { RegularLock } from '@/core/ui/icons/regular-lock';
import { RegularUser } from '@/core/ui/icons/regular-user';
import { TuringBetaLogoWhite } from '@/core/ui/icons/turing-beta-logo-white';
import { Input } from '@/core/ui/input';
import { TermsAndPolicies } from '@/core/ui/terms-and-policies';
import { TuringBenefitsSection } from '@/core/ui/turing-benefits-section';
import { zodResolver } from '@hookform/resolvers/zod';
import { RiAtLine } from '@remixicon/react';
import { Link, createLazyFileRoute } from '@tanstack/react-router';
import { useForm } from 'react-hook-form';
import { Trans, useTranslation } from 'react-i18next';
import type { z } from 'zod';

export const Route = createLazyFileRoute('/_unauth/sign-up')({
  component: RouteComponent,
});

function RouteComponent() {
  const { t } = useTranslation();

  const { mutate: createUser, isPending: isCreateUserPending } =
    useCreateUserMutation();
  const { mutate: login, isPending: isLoginPending } = useLoginMutation();

  const {
    watch,
    register,
    setValue,
    handleSubmit,
    formState: { errors },
  } = useForm<z.infer<typeof registerSchema>>({
    resolver: zodResolver(registerSchema),
    shouldFocusError: false,
  });

  const onSubmit = handleSubmit((data) => {
    const nameParts = data.fullName.trim().split(/\s+/);
    const firstName = nameParts[0] || '';
    const lastName = nameParts.slice(1).join(' ') || '';

    createUser(
      {
        firstName,
        lastName,
        email: data.email,
        password: data.password,
        termsAcceptance: {
          termsOfService: data.termsAndPolicies,
          privacyPolicy: data.termsAndPolicies,
          marketingEmails: data.marketingEmails,
        },
      },
      {
        onSuccess() {
          login({
            email: data.email,
            password: data.password,
          });
        },
      },
    );
  });

  return (
    <main className="row flex h-screen w-full items-center justify-center overflow-hidden bg-neutral-900">
      <section className="col-6 hidden h-full w-full max-w-1/2 2xl:flex">
        <TuringBenefitsSection />
      </section>

      <section
        className={cx(
          'col-12 flex h-full w-full flex-col items-center justify-center bg-radial-[278.82%_137.51%_at_1.95%_3.59%] from-white/2 to-white/2 px-6 py-8 2xl:col-6',
          'lg:px-[136px] lg:py-[86px]',
        )}
      >
        <TuringBetaLogoWhite
          className={cx(
            'mb-[62px] min-h-10 min-w-[250px] max-w-[250px]',
            'md:min-h-[52px] md:min-w-[326px]',
          )}
        />

        <div className="flex w-full flex-col items-center justify-center gap-6 px-0 py-4 md:p-8">
          <AuthNavTabs />

          <form
            onSubmit={onSubmit}
            className="flex w-full max-w-[445px] flex-col"
          >
            <div className="mb-2 flex w-full flex-col gap-2">
              <label
                htmlFor="fullName"
                className="font-jakarta font-normal text-neutral-0 text-sm leading-[170%]"
              >
                {t('auth.register.nameInput.label')}
              </label>
              <Input
                id="fullName"
                type="text"
                icon={
                  <RegularUser className="min-h-6 min-w-6 text-neutral-400" />
                }
                placeholder={t('auth.register.nameInput.placeholder')}
                hasError={!!errors.fullName}
                enableStepper={false}
                enablePlaceholderAnimation={false}
                {...register('fullName')}
              />
              {errors.fullName && (
                <span className="pl-2 font-jakarta font-normal text-danger-main text-xs leading-[100%] tracking-[0.4px]">
                  {t(errors.fullName.message as keyof typeof t)}
                </span>
              )}
            </div>

            <div className="mb-2 flex w-full flex-col gap-2">
              <label
                htmlFor="email"
                className="font-jakarta font-normal text-neutral-0 text-sm leading-[170%]"
              >
                {t('auth.register.emailInput.label')}
              </label>
              <Input
                id="email"
                type="email"
                icon={<RiAtLine className="min-h-6 min-w-6 text-neutral-400" />}
                placeholder={t('auth.register.emailInput.placeholder')}
                hasError={!!errors.email}
                enableStepper={false}
                enablePlaceholderAnimation={false}
                {...register('email')}
              />
              {errors.email && (
                <span className="pl-2 font-jakarta font-normal text-danger-main text-xs leading-[100%] tracking-[0.4px]">
                  {t(errors.email.message as keyof typeof t)}
                </span>
              )}
            </div>

            <div className="mb-6 flex w-full flex-col gap-2">
              <label
                htmlFor="password"
                className="font-jakarta font-normal text-neutral-0 text-sm leading-[170%]"
              >
                {t('auth.register.passwordInput.label')}
              </label>
              <Input
                id="password"
                type="password"
                icon={
                  <RegularLock className="min-h-6 min-w-6 text-neutral-400" />
                }
                placeholder={t('auth.register.passwordInput.placeholder')}
                hasError={!!errors.password}
                enableStepper={false}
                enablePlaceholderAnimation={false}
                {...register('password')}
              />
              {errors.password && (
                <span className="pl-2 font-jakarta font-normal text-danger-main text-xs leading-[100%] tracking-[0.4px]">
                  {t(errors.password.message as keyof typeof t)}
                </span>
              )}
            </div>

            <div className="mb-4 flex w-full items-center gap-2">
              <Checkbox
                id="marketingEmails"
                ariaLabel={t('auth.register.acceptNewsFromTuring')}
                checked={watch('marketingEmails')}
                onCheckedChange={(checked: boolean) => {
                  setValue('marketingEmails', checked);
                }}
                className="min-h-4 min-w-4 rounded-lg"
              />
              <label
                htmlFor="marketingEmails"
                className="cursor-pointer font-jakarta font-normal text-sm leading-[170%]"
              >
                {t('auth.register.acceptNewsFromTuring')}
              </label>
            </div>

            <div className="mb-[62px] flex w-full items-center gap-2">
              <Checkbox
                id="termsAndPolicies"
                ariaLabel={t('termsAndPolicies.title')}
                checked={watch('termsAndPolicies')}
                onCheckedChange={(checked: boolean) => {
                  setValue('termsAndPolicies', checked);
                }}
                className="mb-5 min-h-4 min-w-4 rounded-lg"
              />
              <label
                htmlFor="termsAndPolicies"
                className="cursor-pointer whitespace-break-spaces font-jakarta font-normal text-sm leading-[170%]"
              >
                <Trans
                  i18nKey="termsAndPolicies.title"
                  components={{
                    terms: (
                      <Link
                        to="/terms-of-use"
                        target="_blank"
                        className="font-jakarta font-normal text-sm leading-[170%] underline"
                      />
                    ),
                    policies: (
                      <Link
                        to="/privacy-policy"
                        target="_blank"
                        className="font-jakarta font-normal text-sm leading-[170%] underline"
                      />
                    ),
                  }}
                  values={{
                    terms: t('termsAndPolicies.terms'),
                    policies: t('termsAndPolicies.policies'),
                  }}
                />
              </label>
            </div>

            <Button
              type="submit"
              disabled={!watch('termsAndPolicies')}
              isLoading={isCreateUserPending || isLoginPending}
              className="mt-4 mb-[62px] h-14 bg-neutral-0"
            >
              <p className="font-jakarta font-semibold text-neutral-1000 text-sm leading-[124%]">
                {t('auth.register.registerButton')}
              </p>
            </Button>
          </form>
        </div>

        <TermsAndPolicies />
      </section>
    </main>
  );
}
