import { useRegisterQuestionsMutation } from '@/app/onboarding/model/mutations/use-register-questions-mutation';
import type { OnboardingQuestionsAndAnswers } from '@/app/onboarding/model/types/onboarding-questions-and-answers';
import { zodResolver } from '@hookform/resolvers/zod';
import * as Dialog from '@radix-ui/react-dialog';
// import { useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Button } from 'ui/button/index.js';
import { Input } from 'ui/input/index.js';
import { Label } from 'ui/label/index.js';
import { z } from 'zod';
import { useRegisterFarmMutation } from '../model/mutations/use-register-farm-mutation';

interface FarmFormProps {
	onBack: () => void;
	onboardingAnswers: OnboardingQuestionsAndAnswers;
}

export function FarmForm({ onBack, onboardingAnswers }: FarmFormProps) {
	const { mutate: onboardingMutation } = useRegisterQuestionsMutation();
	const { mutate: farmMutation } = useRegisterFarmMutation();
	const { t } = useTranslation();
	// const navigate = useNavigate();
	const [isModalOpen, setIsModalOpen] = useState(false);

	const formSchema = z.object({
		name: z.string().min(3, t('onboarding.form.validations.requiredName')),
		cep: z
			.string()
			.min(8, t('onboarding.form.validations.requiredCEP'))
			.regex(/^\d{5}-\d{3}$/, t('onboarding.form.validations.invalidCEP')),
		address: z
			.string()
			.min(3, t('onboarding.form.validations.requiredAddress')),
		number: z.string().optional(),
		complement: z.string().optional(),
		neighborhood: z.string().optional(),
		city: z.string().min(3, t('onboarding.form.validations.requiredCity')),
		uf: z.string().min(2, t('onboarding.form.validations.requiredUF')),
	});

	const {
		register,
		handleSubmit,
		formState: { errors },
	} = useForm<z.infer<typeof formSchema>>({
		resolver: zodResolver(formSchema),
		shouldFocusError: false,
	});

	const handleCepChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		let cep = e.target.value.replace(/\D/g, '');
		if (cep.length > 5) cep = `${cep.slice(0, 5)}-${cep.slice(5, 8)}`;
		e.target.value = cep;
	};

	const onSubmit = handleSubmit((data) => {
		onboardingMutation(onboardingAnswers);
		farmMutation(
			{
				name: data.name,
				cep: data.cep.replace('-', ''),
				address: data.address,
				number: data.number,
				complement: data.complement,
				neighborhood: data.neighborhood,
				city: data.city,
				uf: data.uf,
			},
			{
				onSuccess() {
					setIsModalOpen(true);
				},
			},
		);
	});

	return (
		<form className="flex w-full flex-col items-start justify-center">
			<div className="mb-10 flex w-full flex-col items-start justify-center">
				<div className="mb-4 flex w-full flex-col items-center justify-center gap-4 md:flex-row md:gap-6">
					<div className="flex w-full min-w-[60%] flex-col items-center justify-center gap-1">
						<Label htmlFor="farmName" className="mb-2 w-full text-start">
							{t('onboarding.form.farmNameLabel')}
						</Label>
						<Input
							id="farmName"
							type="text"
							placeholder={t('onboarding.form.farmNamePlaceholder')}
							{...register('name')}
							hasError={!!errors.name}
							enablePlaceholderAnimation={false}
						/>
						{errors.name && (
							<span className="w-full pl-4 text-start text-body-caption text-warning-main">
								{errors.name.message}
							</span>
						)}
					</div>

					<div className="flex w-full flex-col items-center justify-center gap-1">
						<Label htmlFor="cep" className="mb-2 w-full text-start">
							{t('onboarding.form.cepLabel')}
						</Label>
						<Input
							id="cep"
							type="text"
							placeholder={t('onboarding.form.cepPlaceholder')}
							{...register('cep')}
							onChange={handleCepChange}
							hasError={!!errors.cep}
							enablePlaceholderAnimation={false}
						/>
						{errors.cep && (
							<span className="w-full pl-4 text-start text-body-caption text-warning-main">
								{errors.cep.message}
							</span>
						)}
					</div>
				</div>

				<div className="mb-4 flex w-full flex-col items-center justify-center gap-4 md:flex-row md:gap-6">
					<div className="flex w-full min-w-[60%] flex-col items-center justify-center gap-1">
						<Label htmlFor="address" className="mb-2 w-full text-start">
							{t('onboarding.form.addressLabel')}
						</Label>
						<Input
							id="address"
							placeholder={t('onboarding.form.addressPlaceholder')}
							type="text"
							{...register('address')}
							hasError={!!errors.address}
							enablePlaceholderAnimation={false}
						/>
						{errors.address && (
							<span className="w-full pl-4 text-start text-body-caption text-warning-main">
								{errors.address.message}
							</span>
						)}
					</div>

					<div className="flex w-full flex-col items-center justify-center gap-4 sm:flex-row">
						<div className="flex w-full flex-col items-center justify-center gap-1">
							<Label htmlFor="number" className="mb-2 w-full text-start">
								{t('onboarding.form.numberLabel')}
							</Label>
							<Input
								id="number"
								placeholder={t('onboarding.form.numberPlaceholder')}
								type="number"
								{...register('number')}
								enablePlaceholderAnimation={false}
							/>
						</div>

						<div className="flex w-full flex-col items-center justify-center gap-1">
							<Label htmlFor="complement" className="mb-2 w-full text-start">
								{t('onboarding.form.complementLabel')}
							</Label>
							<Input
								id="complement"
								placeholder={t('onboarding.form.complementPlaceholder')}
								type="text"
								{...register('complement')}
								enablePlaceholderAnimation={false}
							/>
						</div>
					</div>
				</div>

				<div className="mb-4 flex w-full flex-col items-center justify-center gap-4 md:flex-row md:gap-6">
					<div className="flex w-full min-w-[60%] flex-col items-center justify-center gap-1">
						<Label htmlFor="neighborhood" className="mb-2 w-full text-start">
							{t('onboarding.form.neighborhoodLabel')}
						</Label>
						<Input
							id="neighborhood"
							placeholder={t('onboarding.form.neighborhoodPlaceholder')}
							type="text"
							{...register('neighborhood')}
							enablePlaceholderAnimation={false}
						/>
					</div>

					<div className="flex w-full flex-col items-center justify-center gap-4 sm:flex-row">
						<div className="flex w-full flex-col items-center justify-center gap-1">
							<Label htmlFor="city" className="mb-2 w-full text-start">
								{t('onboarding.form.cityLabel')}
							</Label>
							<Input
								id="city"
								placeholder={t('onboarding.form.cityPlaceholder')}
								type="text"
								{...register('city')}
								hasError={!!errors.city}
								enablePlaceholderAnimation={false}
							/>
							{errors.city && (
								<span className="w-full pl-4 text-start text-body-caption text-warning-main">
									{errors.city.message}
								</span>
							)}
						</div>

						<div className="flex w-full flex-col items-center justify-center gap-1">
							<Label htmlFor="uf" className="mb-2 w-full text-start">
								{t('onboarding.form.UFLabel')}
							</Label>
							<Input
								id="uf"
								placeholder={t('onboarding.form.UFPlaceholder')}
								type="text"
								{...register('uf')}
								hasError={!!errors.uf}
								enablePlaceholderAnimation={false}
							/>
							{errors.uf && (
								<span className="w-full pl-4 text-start text-body-caption text-warning-main">
									{errors.uf.message}
								</span>
							)}
						</div>
					</div>
				</div>
			</div>

			<div className="flex w-full flex-col items-center justify-center gap-6 sm:flex-row">
				<Button
					variant="secondary"
					type="button"
					onClick={onBack}
					className="!bg-transparent order-2 min-w-full px-6 sm:order-1 sm:min-w-[202px] sm:max-w-[202px]"
				>
					<p className="font-semibold ">{t('onboarding.backButton')}</p>
				</Button>

				<Dialog.Root open={isModalOpen}>
					<Dialog.Trigger
						asChild
						onClick={onSubmit}
						className="order-1 min-w-full cursor-pointer rounded-xl sm:order-2 sm:min-w-[202px] sm:max-w-[202px]"
					>
						<span className="h-full w-full">
							<Button variant="primary" className="h-full min-w-full ">
								<p className="font-semibold ">
									{t('onboarding.form.register')}
								</p>
							</Button>
						</span>
					</Dialog.Trigger>
					<Dialog.Portal>
						<Dialog.Overlay className="fixed inset-0 z-10 bg-neutral-1000 opacity-50" />
						<Dialog.Content className="-translate-x-1/2 -translate-y-1/2 fixed top-1/2 left-1/2 z-50 flex w-full max-w-[95%] transform flex-col items-center justify-center rounded-2xl border border-neutral-200/30 bg-black bg-dark-quinary px-6 py-10 shadow-2xl sm:max-w-[604px]">
							<Dialog.DialogTitle className="mb-2 text-center font-semibold font-titillium text-[22px] text-neutral-100 leading-[100%] tracking-[0.4px] lg:text-[26px] xl:text-3xl 2xl:text-[32px]">
								{t('onboarding.form.toast.registerSuccessTitle')}
							</Dialog.DialogTitle>

							<Dialog.DialogDescription className="mb-[46px] text-body-lg text-neutral-100 xl:text-sm 2xl:text-base">
								{t('onboarding.form.toast.registerSuccessDescription')}
							</Dialog.DialogDescription>

							<Button
								variant="primary"
								type="button"
								onClick={() => {}} // TODO: Adicionar navegação para a próxima tela
								className="min-w-full px-6 py-[14px]"
							>
								<p className="font-semibold ">
									{t('onboarding.form.toast.toastButton')}
								</p>
							</Button>
						</Dialog.Content>
					</Dialog.Portal>
				</Dialog.Root>
			</div>
		</form>
	);
}
