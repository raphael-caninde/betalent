import { useLoginMutation } from '@/app/identity/model/mutations/use-login-mutation';
import { zodResolver } from '@hookform/resolvers/zod';
import { RiLockUnlockLine, RiUser3Line } from '@remixicon/react';
import { Link, createLazyFileRoute } from '@tanstack/react-router';
import { useForm } from 'react-hook-form';
import { Button } from 'ui/button/index.tsx';
import { Checkbox } from 'ui/checkbox';
import { Input } from 'ui/input/index.tsx';
import { Label } from 'ui/label/index.tsx';
import type { z } from 'zod';

import { AuthToggle } from '@/core/ui/auth-toggle';
import { LogoEnterprise } from '@/core/ui/icons/logo';
import LoginSchema from '@/schemas/login-schema';
import { useTranslation } from 'react-i18next';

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
	} = useForm<z.infer<typeof LoginSchema>>({
		resolver: zodResolver(LoginSchema),
		shouldFocusError: false,
	});

	const onSubmit = handleSubmit((data) => {
		mutate(data);
	});

	return (
		<main className="flex min-h-dvh bg-gradient-primary bg-gradient-primary p-4">
			<div className="flex w-full items-center justify-center ">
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
						</div>

						<div className="mb-4 flex w-full items-center justify-between">
							<div className="flex items-center gap-1">
								<Checkbox />
								<Label htmlFor="" className="text-body-sm text-neutral-200">
									{t('auth.rememberMe')}
								</Label>
							</div>

							<Link to="/" className="text-body-sm text-neutral-100 underline">
								{t('auth.forgotPassword')}
							</Link>
						</div>

						<Button
							isLoading={isPending}
							type="submit"
							className="mb-8 w-full max-w-60 cursor-pointer px-6 text-body-sm leading-tight"
						>
							{t('auth.signIn')}
						</Button>

						<p className="text-center text-body-sm text-neutral-100">
							{t('auth.dontHaveAccount')}{' '}
							<Link
								to="/sign-up"
								className="text-body-sm text-neutral-100 underline"
							>
								{t('auth.createNow')}
							</Link>
						</p>
					</form>
				</div>
			</div>
		</main>
	);
}
