'use client'

import { useParams } from 'next/navigation'
import { useTranslations } from 'next-intl'
import Link from 'next/link'

import { Header } from '../..'

export default function LocalHeader () {
  const { projectSlug } = useParams()
  const templateFunnelsT = useTranslations('TemplateFunnels')

  return (
    <Header
      title={templateFunnelsT('Header.title')}
      navigation={
        <Link href={`/projects/${projectSlug}/funnels`}>
          {templateFunnelsT('Header.back')}
        </Link>
      }
    />
  )
}
