import { useTranslations } from 'next-intl'

import { UserHistory } from '@/components/organisms/App'
import { useLocale } from '@/hooks'

export async function generateMetadata () {
  const { getMessages } = useLocale()
  const messages = await getMessages()

  return {
    title: messages.LeadHistory.Header.titlePage
  }
}

export default function HistoryLeadPage () {
  const t = useTranslations('LeadHistory.Header')
  const title = t('title')

  return (
    <div className='content-container'>
      <UserHistory.Header title={title} />
      <UserHistory.Body />
    </div>
  )
}
