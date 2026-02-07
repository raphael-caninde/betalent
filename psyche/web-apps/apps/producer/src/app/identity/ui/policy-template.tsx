import { RiLoader2Fill } from '@remixicon/react';
import { useNavigate } from '@tanstack/react-router';
import ReactMarkdown from 'react-markdown';
import { ArrowLeft } from 'ui/icons/arrow-left.tsx';
import { Logo } from 'ui/icons/logo.tsx';
interface PolicyTemplateProps {
	label: string;
	onBack?: () => void;
	content: string;
	isLoading?: boolean;
}

export function PolicyTemplate({
	label,
	content,
	isLoading,
	onBack,
}: PolicyTemplateProps) {
	const navigate = useNavigate();
	const backButton = onBack || (() => navigate({ to: '/sign-up' }));
	return (
		<div className="flex min-h-dvh flex-col bg-neutral-900 px-4 sm:px-8 md:px-16 lg:px-36">
			<div className="flex justify-center py-6 sm:py-8 lg:py-10">
				<Logo className="mb-3 min-h-[20px] max-w-[100px] text-neutral-100 sm:min-h-[25px] sm:max-w-[125px]" />
			</div>
			<div className="flex flex-col gap-4 pb-4 sm:gap-6 lg:gap-8">
				<div className="flex items-center gap-2">
					<button type="button" onClick={backButton}>
						<ArrowLeft className="size-6 text-neutral-100" />
					</button>
					<p className="font-titillium text-neutral-100 text-xl sm:text-2xl">
						{label}
					</p>
				</div>
			</div>
			<div className="relative flex-1">
				<div className="relative h-[calc(100vh-150px)] rounded-lg bg-neutral-800 text-neutral-100 text-xs sm:h-[calc(100vh-250px)] sm:text-base">
					<div className="custom-scrollbar absolute inset-0 right-0 overflow-y-auto whitespace-pre-line p-4 sm:right-[-18px] sm:p-6">
						{isLoading ? (
							<div className="absolute inset-0 flex items-center justify-center">
								<RiLoader2Fill
									className="size-10 animate-spin text-primary-main"
									aria-hidden="true"
								/>
							</div>
						) : (
							<ReactMarkdown>{content}</ReactMarkdown>
						)}
					</div>
				</div>
			</div>
		</div>
	);
}
