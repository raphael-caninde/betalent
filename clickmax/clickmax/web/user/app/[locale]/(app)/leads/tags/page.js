import { useTranslations } from 'next-intl'

import { Leads } from '@/components/organisms/App'
import { useLocale } from '@/hooks'

export async function generateMetadata () {
  const { getMessages } = useLocale()
  const messages = await getMessages()

  return {
    title: messages.Tags.titlePage
  }
}

export default function TagsPage () {
  const t = useTranslations('Tags.Header')
  const title = t('title')
  const subtitle = t('subtitle')

  return (
    <div className='content-container'>
      <Leads.Header title={title} subtitle={subtitle} />
      <Leads.Tags.Body />
    </div>
  )
}
