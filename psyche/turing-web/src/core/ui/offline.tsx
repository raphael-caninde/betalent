import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useOnlineStatus } from '../lib/hooks/use-online-status';
import { Button } from './button';
import { CirclesBackground } from './icons/circles-background';

export function Offline() {
  const isOnline = useOnlineStatus();
  const [dismissed, setDismissed] = useState(false);
  const { t } = useTranslation();

  if (isOnline || dismissed) return null;

  return (
    <section className="fixed inset-0 z-40 flex min-w-full items-center justify-center bg-neutral-900 px-4">
      <CirclesBackground className="absolute inset-0 h-screen w-screen" />

      <div className="z-50 flex w-full max-w-[768px] flex-col items-center justify-center gap-4">
        <div className="flex w-full flex-col items-center justify-center gap-2">
          <h1 className="text-center font-jakarta font-semibold text-[32px] text-neutral-100 leading-[124%]">
            {t('offline.title')}
          </h1>
          <p className="text-center font-jakarta font-normal text-neutral-300 text-sm leading-[170%]">
            {t('offline.description')}
          </p>
        </div>

        <div className="flex w-full flex-col items-center justify-center gap-4">
          <Button
            onClick={() => window.location.reload()}
            className="flex w-full items-center justify-center px-6 py-4 font-jakarta font-semibold text-neutral-1000 text-sm leading-[124%]"
          >
            {t('offline.retryButton')}
          </Button>
          <Button
            onClick={() => setDismissed(true)}
            className="flex w-full items-center justify-center border-2 border-neutral-0 bg-transparent px-6 py-4 font-jakarta font-semibold text-neutral-100 text-sm leading-[124%]"
          >
            {t('offline.cancelButton')}
          </Button>
        </div>
      </div>
    </section>
  );
}
