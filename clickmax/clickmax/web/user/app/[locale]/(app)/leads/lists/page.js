import { useTranslations } from 'next-intl'

import { Leads } from '@/components/organisms/App'
import { useLocale } from '@/hooks'

export async function generateMetadata () {
  const { getMessages } = useLocale()
  const messages = await getMessages()

  return {
    title: messages.Lists.titlePage
  }
}

export default function ListsPage () {
  const t = useTranslations('Lists.Header')
  const title = t('title')

  return (
    <div className='content-container'>
      <Leads.Header title={title} />
      <Leads.Lists.Body />
    </div>
  )
}
