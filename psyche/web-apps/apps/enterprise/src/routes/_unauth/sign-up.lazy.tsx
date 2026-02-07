import { useCreateUserMutation } from '@/app/identity/model/mutations/use-create-user-mutation';
import { useLoginMutation } from '@/app/identity/model/mutations/use-login-mutation';
import { AuthToggle } from '@/core/ui/auth-toggle';
import { LogoEnterprise } from '@/core/ui/icons/logo';
import RegisterSchema from '@/schemas/register-schema';
import { zodResolver } from '@hookform/resolvers/zod';
import { RiLockUnlockLine, RiUser3Line } from '@remixicon/react';
import { createLazyFileRoute } from '@tanstack/react-router';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Button } from 'ui/button/index.js';
import { Input } from 'ui/input/index.js';
import type { z } from 'zod';

export const Route = createLazyFileRoute('/_unauth/sign-up')({
	component: RouteComponent,
});

function RouteComponent() {
	const { t } = useTranslation();

	const { mutate, isPending } = useCreateUserMutation();
	const { mutate: login, isPending: isLoginPending } = useLoginMutation();

	const {
		register,
		handleSubmit,
		formState: { errors },
	} = useForm<z.infer<typeof RegisterSchema>>({
		resolver: zodResolver(RegisterSchema),
		mode: 'onChange',
		shouldFocusError: false,
	});

	const onSubmit = handleSubmit((data) => {
		const nameParts = data.fullName.trim().split(/\s+/);
		const firstName = nameParts[0] || '';
		const lastName = nameParts.slice(1).join(' ') || '';

		mutate(
			{
				firstName,
				lastName,
				email: data.email,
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

	return (
		<main className="flex min-h-dvh bg-gradient-primary p-4">
			<div className="flex w-full items-center justify-center">
				<div className="form-background-gradient flex w-full max-w-[580px] flex-col items-center rounded-2xl p-10 shadow-level-1">
					<LogoEnterprise className="mb-12 w-full max-w-[400px]" />
					<div className="mb-10 flex flex-col items-center justify-center gap-4">
						<h1 className="text-neutral-0 text-tt-heading-sm">
							{t('auth.welcome')}
						</h1>
						<p className="text-neutral-0 text-tt-body-lg">
							{t('auth.subtitle')}
						</p>
					</div>

					<div className="mb-8 flex w-full justify-center">
						<AuthToggle />
					</div>

					<form
						onSubmit={onSubmit}
						className="flex w-full flex-col items-center"
					>
						<div className="mb-4 flex w-full flex-col gap-y-2">
							<div className="relative flex flex-col">
								<Input
									id="name-form-item"
									type="text"
									placeholder={t('auth.fullName')}
									hasError={!!errors.fullName}
									icon={<RiUser3Line size={21} className="text-neutral-400" />}
									{...register('fullName')}
								/>
							</div>
							{errors.fullName && (
								<span className="pl-2 text-body-caption text-warning-main">
									{t(errors.fullName.message as keyof typeof t)}
								</span>
							)}
							<div className="relative flex flex-col">
								<Input
									id="email-form-item"
									type="email"
									autoComplete="email"
									placeholder={t('auth.email')}
									hasError={!!errors.email}
									icon={<RiUser3Line size={21} className="text-neutral-400" />}
									{...register('email')}
								/>
							</div>
							{errors.email && (
								<span className="pl-2 text-body-caption text-warning-main">
									{t(errors.email.message as keyof typeof t)}
								</span>
							)}
							<div className="flex flex-col">
								<Input
									id="password-form-item"
									type="password"
									autoComplete="current-password"
									hasError={!!errors.password}
									placeholder={t('auth.password')}
									icon={
										<RiLockUnlockLine size={21} className="text-neutral-400" />
									}
									{...register('password')}
								/>
							</div>
							{errors.password && (
								<span className="pl-2 text-body-caption text-warning-main">
									{t(errors.password.message as keyof typeof t)}
								</span>
							)}
							<div className="flex flex-col">
								<Input
									id="confirm-password-form-item"
									type="password"
									autoComplete="current-password"
									hasError={!!errors.confirmPassword}
									placeholder={t('auth.confirmPassword')}
									icon={
										<RiLockUnlockLine size={21} className="text-neutral-400" />
									}
									{...register('confirmPassword')}
								/>
							</div>
							{errors.confirmPassword && (
								<span className="pl-2 text-body-caption text-warning-main">
									{t(errors.confirmPassword.message as keyof typeof t)}
								</span>
							)}
						</div>

						<Button
							isLoading={isPending || isLoginPending}
							type="submit"
							className="mb-8 w-full max-w-[234px] cursor-pointer px-6 text-body-sm leading-tight"
						>
							{t('auth.register')}
						</Button>
					</form>
				</div>
			</div>
		</main>
	);
}
