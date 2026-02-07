import { Divider } from '@/core/ui/divider';
import { Chevron } from '@/core/ui/icons/chevron';
import { FullLogo } from '@/core/ui/icons/full-logo';
import { RiLoader2Fill } from '@remixicon/react';
import { useNavigate } from '@tanstack/react-router';

interface TermsAndPoliciesTemplateProps {
  label: string;
  onBack?: () => void;
  content: string;
  isLoading?: boolean;
}

export function TermsAndPoliciesTemplate({
  label,
  content,
  onBack,
  isLoading,
}: TermsAndPoliciesTemplateProps) {
  const navigate = useNavigate();
  const onBackFallback = onBack || (() => navigate({ to: '/sign-up' }));

  return (
    <div className="flex min-h-dvh flex-col bg-neutral-900 px-4 sm:px-8 md:px-16 lg:px-36">
      <div className="flex justify-center py-6 sm:py-8 lg:py-10">
        <FullLogo className="mb-3 min-h-[20px] max-w-[100px] text-neutral-100 sm:min-h-[25px] sm:max-w-[125px]" />
      </div>
      <div className="flex flex-col gap-4 pb-4 sm:gap-6 lg:gap-8">
        <div className="flex flex-col items-start justify-center gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onBackFallback}
              className="cursor-pointer"
            >
              <Chevron className="size-6 text-neutral-100" />
            </button>
            <p className="font-jakarta font-semibold text-2xl text-neutral-100 leading-[124%] sm:text-[32px]">
              {label}
            </p>
          </div>
          <Divider />
        </div>
      </div>
      <div className="relative flex-1">
        <div className="relative h-[calc(100vh-150px)] rounded-2xl bg-neutral-800 text-neutral-100 text-xs leading-[140%] tracking-[0.048px] sm:h-[calc(100vh-250px)] sm:text-base">
          <div className="custom-scrollbar absolute inset-0 right-0 overflow-y-auto p-4 sm:right-[-18px] sm:p-6">
            {isLoading ? (
              <div className="absolute inset-0 flex items-center justify-center">
                <RiLoader2Fill
                  className="size-10 animate-spin text-primary-main"
                  aria-hidden="true"
                />
              </div>
            ) : (
              <div
                // biome-ignore lint/security/noDangerouslySetInnerHtml: <explanation>
                dangerouslySetInnerHTML={{ __html: content }}
                className="flex flex-col space-y-2.5"
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
