import { FarmForm } from '@/app/farm/ui/farm-form';
import { AuthBackground } from '@/app/identity/ui/auth-background';
import { useListQuestionsQuery } from '@/app/onboarding/model/queries/use-list-questions-query';
import type { OnboardingQuestionsAndAnswers } from '@/app/onboarding/model/types/onboarding-questions-and-answers';
import { RiLoader2Fill } from '@remixicon/react';
import { createLazyFileRoute } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from 'ui/button/index.js';
import { LogoBeta } from 'ui/icons/logo.js';
import { cx } from 'ui/lib/tailwind-utils.js';

export const Route = createLazyFileRoute('/_auth/onboarding')({
	component: RouteComponent,
});

type Answer = {
	id: string;
	translate: string;
};

type Step = {
	id: number;
	type: string;
	question?: string;
	answers?: Answer[];
};

function RouteComponent() {
	const { t } = useTranslation();
	const { data: questionsAndAnswers, isLoading } = useListQuestionsQuery();
	const [steps, setSteps] = useState<Step[]>([]);
	const [currentStepIndex, setCurrentStepIndex] = useState(0);
	const [selectedAnswers, setSelectedAnswers] =
		useState<OnboardingQuestionsAndAnswers>({});

	const currentStep = steps[currentStepIndex] ?? {};
	const isFirstStep = currentStepIndex === 0;
	const showForm = currentStepIndex === steps.length - 1;

	const handleAnswerSelect = (selectedAnswer: string) => {
		if (!currentStep.question) return;

		setSelectedAnswers((prev) => {
			const currentAnswers = prev[currentStep.question as string];
			let newAnswers: string | string[];

			if (currentStep.question === 'farmSizes') {
				newAnswers = selectedAnswer;
			} else {
				const answersArray = Array.isArray(currentAnswers)
					? currentAnswers
					: [];
				newAnswers = answersArray.includes(selectedAnswer)
					? answersArray.filter((answer) => answer !== selectedAnswer)
					: [...answersArray, selectedAnswer];
			}

			return currentStep.question === 'farmSizes'
				? { ...prev, farmSizeId: newAnswers }
				: { ...prev, [currentStep.question as string]: newAnswers };
		});
	};

	const handleNext = () => {
		setCurrentStepIndex((prev) => Math.min(prev + 1, steps.length - 1));
	};

	const handleBack = () => {
		setCurrentStepIndex((prev) => Math.max(prev - 1, 0));
	};

	useEffect(() => {
		if (isLoading) return;

		setSteps([
			...Object.entries(questionsAndAnswers).map(
				([question, answers], index) => ({
					id: index,
					type: 'question',
					question,
					answers: answers as Answer[],
				}),
			),
			{ id: Object.keys(questionsAndAnswers).length, type: 'form' },
		]);
	}, [isLoading, questionsAndAnswers]);

	if (isLoading) {
		return (
			<main className="relative flex min-h-dvh justify-center px-4 py-20 sm:px-8 md:px-16 lg:px-24 xl:px-32 2xl:px-[353px]">
				<AuthBackground />
				<RiLoader2Fill
					className="size-10 w-full shrink-0 animate-spin self-center text-primary-main"
					aria-hidden="true"
				/>
			</main>
		);
	}

	return (
		<main className="relative flex min-h-dvh justify-center px-4 py-20 sm:px-8 md:px-16 lg:px-24 xl:px-32 2xl:px-[353px]">
			<AuthBackground />

			<section className="relative z-10 flex min-h-full min-w-full flex-col items-center">
				<LogoBeta />

				{showForm ? (
					<div className="my-10 flex w-full flex-col items-center justify-center rounded-2xl bg-neutral-1000 p-8 sm:my-auto sm:items-start">
						<h1 className="w-full text-neutral-100 text-tt-heading-lg ">
							{t('onboarding.form.title')}
						</h1>

						<p className="mb-[49px] w-full text-body-caption text-neutral-100 lg:text-sm">
							{t('onboarding.form.description')}
						</p>

						<FarmForm onBack={handleBack} onboardingAnswers={selectedAnswers} />
					</div>
				) : (
					<>
						<div className="mt-auto mb-6 flex max-w-[734px] flex-col items-center justify-center gap-8 rounded-2xl bg-neutral-800 p-8">
							<p className="text-center text-neutral-100 text-tt-heading-lg ">
								{currentStep.question
									? t(`onboarding.questions.${currentStep.question}`)
									: ''}
							</p>

							<div className="flex flex-wrap justify-center gap-2">
								{currentStep.answers?.map(({ id, translate }) => {
									const isSelected =
										currentStep.question === 'farmSizes'
											? selectedAnswers.farmSizeId === id
											: selectedAnswers[
													currentStep.question as string
												]?.includes(id);

									const baseClasses =
										'cursor-pointer rounded-full border px-3 py-2';
									const selectedClasses =
										'border-primary-main bg-primary-dark/50';
									const defaultClasses = 'border-neutral-400 bg-transparent';

									return (
										<div
											key={id}
											onClick={() => handleAnswerSelect(id)}
											className={cx(
												baseClasses,
												isSelected ? selectedClasses : defaultClasses,
											)}
										>
											<p className="text-center text-body-caption text-neutral-100 ">
												{translate}
											</p>
										</div>
									);
								})}
							</div>
						</div>

						<div className="mb-auto flex w-full flex-col items-center justify-center gap-x-6 gap-y-4 sm:flex-row">
							{!isFirstStep && (
								<Button
									variant="ghost"
									type="button"
									onClick={handleBack}
									className="!bg-transparent order-2 min-w-full border border-light-senary sm:order-1 sm:min-w-[202px]"
								>
									<p className="font-semibold">{t('onboarding.backButton')}</p>
								</Button>
							)}

							<Button
								type="button"
								onClick={handleNext}
								disabled={(() => {
									if (!currentStep?.question) return true;

									if (currentStep.question === 'farmSizes') {
										return !selectedAnswers.farmSizeId;
									}

									return !selectedAnswers[currentStep.question]?.length;
								})()}
								className="order-1 min-w-full sm:order-2 sm:min-w-[202px]"
							>
								<p className="font-semibold">{t('onboarding.nextButton')}</p>
							</Button>
						</div>
					</>
				)}

				<div className="mt-auto flex items-center justify-center gap-2">
					{steps.map(({ id }, index) => (
						<span
							key={id}
							className={cx(
								'h-2 rounded-full transition-all duration-300 ease-out',
								index === currentStepIndex
									? 'w-16 bg-secondary-main'
									: 'w-6 bg-secondary-light',
							)}
						/>
					))}
				</div>
			</section>
		</main>
	);
}
