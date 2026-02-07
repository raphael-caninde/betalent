import { RiLoader2Fill } from '@remixicon/react';

export function Loading() {
  return (
    <div className="fixed inset-0 flex h-screen w-full items-center justify-center bg-auto">
      <RiLoader2Fill
        className="size-10 shrink-0 animate-spin text-neutral-300"
        aria-hidden="true"
      />
    </div>
  );
}
