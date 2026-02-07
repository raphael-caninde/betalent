import { useLoginMutation } from '@/app/identity/model/mutations/use-login-mutation';
import { loginSchema } from '@/app/identity/model/schemas/auth-schemas';
import { cx } from '@/core/lib/tailwind/tailwind-utils';
import { AuthNavTabs } from '@/core/ui/auth-nav-tabs';
import { Button } from '@/core/ui/button';
import { RegularLock } from '@/core/ui/icons/regular-lock';
import { TuringBetaLogoWhite } from '@/core/ui/icons/turing-beta-logo-white';
import { Input } from '@/core/ui/input';
import { TermsAndPolicies } from '@/core/ui/terms-and-policies';
import { TuringBenefitsSection } from '@/core/ui/turing-benefits-section';
import { zodResolver } from '@hookform/resolvers/zod';
import { RiAtLine } from '@remixicon/react';
import { Link, createLazyFileRoute } from '@tanstack/react-router';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { z } from 'zod';

export const Route = createLazyFileRoute('/_unauth/login')({
  component: RouteComponent,
});

function RouteComponent() {
  const { t } = useTranslation();

  const { mutate, isPending } = useLoginMutation();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    shouldFocusError: false,
  });

  const onSubmit = handleSubmit((data) => {
    mutate(data);
  });

  return (
    <main className="row flex h-screen w-full items-center justify-center overflow-hidden bg-neutral-900">
      <section className="col-6 hidden min-h-full w-full max-w-1/2 2xl:flex">
        <TuringBenefitsSection />
      </section>

      <section
        className={cx(
          'col-12 flex h-full w-full flex-col items-center justify-center bg-radial-[278.82%_137.51%_at_1.95%_3.59%] from-white/2 to-white/2 px-6 py-8 2xl:col-6',
          'lg:gap-16 lg:px-[136px] lg:py-[86px]',
        )}
      >
        <TuringBetaLogoWhite
          className={cx(
            'min-h-10 min-w-[250px] max-w-[250px]',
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
                htmlFor="email"
                className="font-jakarta font-normal text-neutral-0 text-sm leading-[170%]"
              >
                {t('auth.login.emailInput.label')}
              </label>
              <Input
                id="email"
                type="email"
                icon={<RiAtLine className="min-h-6 min-w-6 text-neutral-400" />}
                placeholder={t('auth.login.emailInput.placeholder')}
                hasError={!!errors.email}
                enableStepper={false}
                enablePlaceholderAnimation={false}
                {...register('email')}
              />
            </div>
            {errors.email && (
              <span className="mb-2 pl-2 font-jakarta font-normal text-danger-main text-xs leading-[100%] tracking-[0.4px]">
                {t(errors.email.message as keyof typeof t)}
              </span>
            )}

            <div className="mb-2 flex w-full flex-col gap-2">
              <label
                htmlFor="password"
                className="font-jakarta font-normal text-neutral-0 text-sm leading-[170%]"
              >
                {t('auth.login.passwordInput.label')}
              </label>
              <Input
                id="password"
                type="password"
                icon={
                  <RegularLock className="min-h-6 min-w-6 text-neutral-400" />
                }
                placeholder={t('auth.login.passwordInput.placeholder')}
                hasError={!!errors.password}
                enableStepper={false}
                enablePlaceholderAnimation={false}
                {...register('password')}
              />
            </div>
            {errors.password && (
              <span className="mb-2 pl-2 font-jakarta font-normal text-danger-main text-xs leading-[100%] tracking-[0.4px]">
                {t(errors.password.message as keyof typeof t)}
              </span>
            )}

            <Button
              type="submit"
              isLoading={isPending}
              className="mt-4 mb-6 h-14 bg-neutral-0"
            >
              <p className="font-jakarta font-semibold text-neutral-1000 text-sm leading-[124%]">
                {t('auth.login.loginButton')}
              </p>
            </Button>
          </form>

          <div className="flex w-full items-center justify-center gap-2">
            <p className="font-jakarta font-normal text-neutral-200 text-sm leading-[170%]">
              {t('auth.login.doNotHaveAccount')}
            </p>
            <Link
              to="/sign-up"
              className="font-jakarta font-normal text-neutral-100 text-sm leading-[170%] underline"
            >
              {t('auth.login.createAccount')}
            </Link>
          </div>
        </div>

        <TermsAndPolicies />
      </section>
    </main>
  );
}
