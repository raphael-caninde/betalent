'use client'
import { globalActions } from '@/store'
import { useParams } from 'next/navigation'
import { useEffect } from 'react'

export default function WorkflowLayout ({ children }) {
  const { projectSlug } = useParams()

  useEffect(() => {
    return () => globalActions.workflowFilters.reset()
  }, [projectSlug])

  return children
}
