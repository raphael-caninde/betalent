import { cx } from '@/core/lib/tailwind/tailwind-utils';
import { TuringBetaLogoWhite } from '@/core/ui/icons/turing-beta-logo-white';
import { TermsAndPolicies } from '@/core/ui/terms-and-policies';
import { TuringBenefitsSection } from '@/core/ui/turing-benefits-section';
import { Link, createLazyFileRoute } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

export const Route = createLazyFileRoute('/_unauth/welcome')({
  component: RouteComponent,
});

function RouteComponent() {
  const { t } = useTranslation();

  return (
    <main className="row g-0 flex h-screen w-full items-center justify-center overflow-hidden bg-neutral-900">
      <section className="col-6 hidden min-h-full w-full max-w-1/2 2xl:flex">
        <TuringBenefitsSection />
      </section>

      <section
        className={cx(
          'col-12 flex h-full w-full flex-col items-center justify-center bg-radial-[278.82%_137.51%_at_1.95%_3.59%] from-white/2 to-white/2 px-6 py-8 2xl:col-6',
          'lg:px-[152px] lg:py-[102px]',
        )}
      >
        <div
          className={cx(
            'flex w-full max-w-[400px] flex-col items-center justify-center',
            '2xl:items-start',
          )}
        >
          <TuringBetaLogoWhite
            className={cx(
              'mb-16 min-h-10 min-w-[250px] max-w-[250px]',
              'md:min-h-[52px] md:min-w-[326px]',
            )}
          />

          <h1
            className={cx(
              'mb-8 max-w-[300px] text-center font-jakarta font-semibold text-2xl text-neutral-0 leading-[124%]',
              '2xl:max-w-[445px] 2xl:text-start 2xl:text-[32px]',
            )}
          >
            {t('auth.title')}
          </h1>

          <div
            className={cx(
              'mb-16 flex w-full items-center justify-center',
              '2xl:items-start 2xl:justify-start',
            )}
          >
            <Link
              to={'/login'}
              className="flex w-full max-w-[146px] items-center justify-center rounded-full bg-neutral-0 px-4 py-2 font-normal font-poppins text-neutral-700 text-sm md:text-base"
            >
              {t('auth.login.title')}
            </Link>
            <Link
              to={'/sign-up'}
              className="flex w-full max-w-[146px] items-center justify-center rounded-full px-4 py-2 font-normal font-poppins text-sm md:text-base"
            >
              {t('auth.register.title')}
            </Link>
          </div>

          <TermsAndPolicies />
        </div>
      </section>
    </main>
  );
}
