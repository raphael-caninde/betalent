'use client'

import { TopBar as TopBarDS } from '@clickmax/ui'
import React from 'react'
import { useRouter } from '@/hooks'

export default function TopBar () {
  const {
    isFunnelEditor,
    isPageEditor,
    isPagePreview,
    isImportFunnel,
    isImportWorkflow,
    isOffer,
    isWorkflowEditor,
    isWorkflowEditorImport,
  } = useRouter()

  if (isFunnelEditor || isPageEditor || isPagePreview || isImportFunnel || isOffer || isImportWorkflow || isWorkflowEditor || isWorkflowEditorImport) {
    return <></>
  }

  return (
    <div className='relative z-[47] content-container !pb-0 !h-min min-h-[8px]'>
      <TopBarDS paddingBeforeScrolling='px-6' />
    </div>
  )
}
