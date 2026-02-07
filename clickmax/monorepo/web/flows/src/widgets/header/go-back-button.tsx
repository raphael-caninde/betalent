import type { PropsWithChildren } from 'react'
import { ArrowLeft } from '@/shared/ui/icons'

export function GoBackButton({ children }: PropsWithChildren) {
  function goBack() {
    window.top?.postMessage('cm-workflow-builder/leave', '*')
  }

  return (
    <button
      type="button"
      className="flex w-[100px] items-center font-bold text-black-base text-sm"
      onClick={goBack}
    >
      <ArrowLeft />
      {children}
    </button>
  )
}
