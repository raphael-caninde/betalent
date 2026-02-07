import { useLoginMutation } from '@/app/identity/model/mutations/use-login-mutation';
import { AuthBackground } from '@/app/identity/ui/auth-background';
import { AuthTabs } from '@/app/identity/ui/auth-tabs';
import { AuthTopSection } from '@/app/identity/ui/auth-top-section';
import { LegalLinks } from '@/app/identity/ui/legal-links';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, createLazyFileRoute } from '@tanstack/react-router';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Button } from 'ui/button/index.js';
import { Person } from 'ui/icons/person.js';
import { Unlock } from 'ui/icons/unlock.js';
import { Input } from 'ui/input/index.js';
import { inputIconVariant } from 'ui/input/input-styles.js';
import { z } from 'zod';
export const Route = createLazyFileRoute('/_unauth/login')({
	component: RouteComponent,
});

function RouteComponent() {
	const { t } = useTranslation();

	return (
		<main className="relative flex min-h-dvh justify-center">
			<AuthBackground />
			<section className="relative z-10 flex h-dvh w-full flex-col items-center bg-neutral-900 p-10 pt-20 sm:my-auto sm:h-fit sm:w-[544px] sm:rounded-2xl sm:pt-10">
				<AuthTopSection />

				<div className="flex w-full flex-col items-center justify-center gap-8">
					<AuthTabs />

					<SignInForm />

					<div className="mb-14 flex w-full items-center justify-center gap-2 text-body-sm text-neutral-100 ">
						<p>{t('auth.login.noAccount')}</p>

						<Link to="/sign-up" className="underline">
							{t('auth.login.register')}
						</Link>
					</div>
				</div>

				<LegalLinks />
			</section>
		</main>
	);
}

function SignInForm() {
	const { t } = useTranslation();

	const formSchema = z.object({
		email: z
			.string()
			.min(1, t('auth.validation.emailRequired'))
			.email(t('auth.validation.emailInvalid')),
		password: z
			.string()
			.min(1, t('auth.validation.passwordRequired'))
			.min(8, t('auth.validation.passwordMin')),
	});

	const { mutate, isPending } = useLoginMutation();

	const {
		register,
		handleSubmit,
		formState: { errors },
	} = useForm<z.infer<typeof formSchema>>({
		resolver: zodResolver(formSchema),
		shouldFocusError: false,
	});

	const onSubmit = handleSubmit((data) => {
		mutate(data);
	});
	return (
		<form onSubmit={onSubmit} className="flex w-full flex-col gap-y-4">
			<div className="flex flex-col gap-y-2">
				<div className="flex flex-col space-y-2">
					<Input
						icon={<Person className={inputIconVariant(!!errors.email)} />}
						type="email"
						autoComplete="email"
						placeholder={t('auth.login.email')}
						{...register('email')}
						hasError={!!errors.email}
					/>
					{errors.email && (
						<span className="pl-4 text-warning-main text-xs">
							{errors.email.message}
						</span>
					)}
				</div>
				<div className="flex flex-col space-y-2">
					<Input
						icon={<Unlock className={inputIconVariant(!!errors.password)} />}
						type="password"
						autoComplete="current-password"
						placeholder={t('auth.login.password')}
						{...register('password')}
						hasError={!!errors.password}
					/>
					{errors.password && (
						<span className="pl-4 text-warning-main text-xs">
							{errors.password.message}
						</span>
					)}
				</div>
			</div>
			<div className="flex w-full flex-col gap-y-10">
				<Button isLoading={isPending} type="submit" variant="primary">
					<p className="text-tt-heading-xs">{t('auth.login.enter')}</p>
				</Button>
			</div>
		</form>
	);
}
