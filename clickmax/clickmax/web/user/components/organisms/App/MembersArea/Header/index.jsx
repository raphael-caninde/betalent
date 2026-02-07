'use client'

import { useTranslations } from 'next-intl'

import Header from '../../Header'

export default function LocalHeader () {
  const t = useTranslations('MembersArea.Header')

  const title = t('title')

  return (
    <>
      <Header
          title={title}
          articleId={false}
        >
      </Header>
    </>
  )
}
