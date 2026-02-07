'use client'

import { useTranslations } from 'next-intl'
import { useParams } from 'next/navigation'
import Link from 'next/link'

import { Header } from '../..'

export default function LocalHeader () {
  const t = useTranslations('TemplatesWorkflow.Header')
  const { projectSlug } = useParams()

  return (
    <Header title={'Sequência de recuperação de vendas'} navigation={<Link href={`/projects/${projectSlug}/automations/create`}>{t('back')}</Link>} />
  )
}
