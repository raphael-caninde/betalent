'use client'

import { useParams } from 'next/navigation'
import { useSnapshot } from 'valtio'
import { useEffect } from 'react'

import { globalActions, globalStore } from '@/store'
import { Header } from '../..'

export default function LocalHeader () {
  const { projectSlug } = useParams()

  const { project } = useSnapshot(globalStore)

  useEffect(() => {
    globalActions.project.show({ projectSlug })
  }, [])

  const projectData = project.show.data

  return (
    <Header
      title={projectData?.name}
    />
  )
}
