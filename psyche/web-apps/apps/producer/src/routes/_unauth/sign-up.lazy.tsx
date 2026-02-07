import { useLoginMutation } from '@/app/identity/model/mutations/use-login-mutation';
import { useRegisterMutation } from '@/app/identity/model/mutations/use-register-mutation';
import { AuthBackground } from '@/app/identity/ui/auth-background';
import { AuthTabs } from '@/app/identity/ui/auth-tabs';
import { AuthTopSection } from '@/app/identity/ui/auth-top-section';
import { LegalLinks } from '@/app/identity/ui/legal-links';
import { zodResolver } from '@hookform/resolvers/zod';
import { createLazyFileRoute } from '@tanstack/react-router';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Trans } from 'react-i18next';
import { Button } from 'ui/button/index.tsx';
import { Checkbox } from 'ui/checkbox';
import { Person } from 'ui/icons/person.tsx';
import { PhoneKeys } from 'ui/icons/phone-keys.tsx';
import { Unlock } from 'ui/icons/unlock.tsx';
import { Input } from 'ui/input/index.tsx';
import { inputIconVariant } from 'ui/input/input-styles.ts';
import { z } from 'zod';

export const Route = createLazyFileRoute('/_unauth/sign-up')({
	component: RouteComponent,
});

function RouteComponent() {
	return (
		<main className="relative flex min-h-dvh justify-center">
			<AuthBackground />
			<section className="relative z-10 flex h-fit w-full flex-col items-center bg-neutral-900 p-10 pt-20 sm:my-auto sm:w-[544px] sm:rounded-2xl sm:pt-10">
				<AuthTopSection />

				<div className="mb-14 flex w-full flex-col items-center justify-center gap-8">
					<AuthTabs />
					<SignUpForm />
				</div>

				<LegalLinks />
			</section>
		</main>
	);
}

function SignUpForm() {
	const { mutate, isPending } = useRegisterMutation();
	const { mutate: login, isPending: isLoginPending } = useLoginMutation();
	const { t } = useTranslation();

	const formSchema = z
		.object({
			name: z
				.string()
				.min(1, t('auth.validation.nameRequired'))
				.refine((value) => value.trim().split(/\s+/).length >= 2, {
					message: t('auth.validation.nameMin'),
				}),
			email: z
				.string()
				.min(1, t('auth.validation.emailRequired'))
				.email(t('auth.validation.emailInvalid')),
			phone: z
				.string()
				.min(1, t('auth.validation.phoneRequired'))
				.regex(/^\+?[1-9]\d{9,14}$/, t('auth.validation.phoneInvalid')),
			password: z
				.string()
				.min(1, t('auth.validation.passwordRequired'))
				.min(8, t('auth.validation.passwordMin')),
			matchedPassword: z.string(),
			terms: z.boolean(),
		})
		.refine((data) => data.password === data.matchedPassword, {
			message: t('auth.validation.passwordMatch'),
			path: ['matchedPassword'],
		});

	const {
		register,
		watch,
		handleSubmit,
		setValue,
		formState: { errors },
	} = useForm<z.infer<typeof formSchema>>({
		resolver: zodResolver(formSchema),
		shouldFocusError: false,
	});

	const onSubmit = handleSubmit((data) => {
		const nameParts = data.name.trim().split(/\s+/);
		const firstName = nameParts.shift() || '';
		const lastName = nameParts.join(' ') || '';

		mutate(
			{
				firstName,
				lastName,
				email: data.email,
				phone: data.phone,
				password: data.password,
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

	const terms = watch('terms');

	return (
		<form onSubmit={onSubmit} className="flex w-full flex-col gap-y-6">
			<div className="flex flex-col gap-y-2">
				<div className="flex flex-col space-y-2">
					<Input
						icon={<Person className={inputIconVariant(!!errors.name)} />}
						type="text"
						autoComplete="name"
						placeholder={t('auth.register.name')}
						{...register('name')}
						hasError={!!errors.name}
					/>
					{errors.name && (
						<span className="pl-4 text-warning-main text-xs">
							{errors.name.message}
						</span>
					)}
				</div>
				<div className="flex flex-col space-y-2">
					<Input
						icon={<Person className={inputIconVariant(!!errors.email)} />}
						type="email"
						autoComplete="email"
						placeholder={t('auth.register.email')}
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
						icon={<PhoneKeys className={inputIconVariant(!!errors.phone)} />}
						type="tel"
						autoComplete="tel"
						placeholder={t('auth.register.phone')}
						{...register('phone')}
						hasError={!!errors.phone}
					/>
					{errors.phone && (
						<span className="pl-4 text-warning-main text-xs">
							{errors.phone.message}
						</span>
					)}
				</div>
				<div className="flex flex-col space-y-2">
					<Input
						icon={<Unlock className={inputIconVariant(!!errors.password)} />}
						type="password"
						autoComplete="current-password"
						placeholder={t('auth.register.password')}
						{...register('password')}
						hasError={!!errors.password}
					/>
					{errors.password && (
						<span className="pl-4 text-warning-main text-xs">
							{errors.password.message}
						</span>
					)}
				</div>
				<div className="flex flex-col space-y-2">
					<Input
						icon={
							<Unlock className={inputIconVariant(!!errors.matchedPassword)} />
						}
						type="password"
						autoComplete="current-password"
						placeholder={t('auth.register.confirmPassword')}
						{...register('matchedPassword')}
						hasError={!!errors.matchedPassword}
					/>
					{errors.matchedPassword && (
						<span className="pl-4 text-warning-main text-xs">
							{errors.matchedPassword.message}
						</span>
					)}
				</div>
			</div>

			<div className="flex w-full flex-col gap-y-10">
				<Button
					isLoading={isPending || isLoginPending}
					type="submit"
					disabled={!terms}
				>
					<p className=" text-tt-heading-xs">{t('auth.register.enter')}</p>
				</Button>

				<div className="flex space-x-2">
					<Checkbox
						id="terms"
						checked={watch('terms')}
						onCheckedChange={(checked: boolean) => {
							setValue('terms', checked);
						}}
					/>
					<label
						htmlFor="terms"
						className="cursor-pointer text-body-caption text-neutral-300 "
					>
						<Trans
							i18nKey="auth.terms.title"
							components={{
								terms: (
									<a
										href="/terms-of-use"
										target="_blank"
										rel="noreferrer"
										className="text-body-caption underline"
									/>
								),
								policy: (
									<a
										href="/privacy-policy"
										target="_blank"
										rel="noreferrer"
										className="text-body-caption underline"
									/>
								),
								turing: <span />,
							}}
							values={{
								terms: t('auth.terms.terms'),
								policy: t('auth.terms.policy'),
								turing: t('auth.terms.turing'),
							}}
						/>
					</label>
				</div>
			</div>
		</form>
	);
}
