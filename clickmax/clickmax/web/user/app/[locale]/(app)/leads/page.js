import { useTranslations } from 'next-intl'

import { Leads } from '@/components/organisms/App'
import { useLocale } from '@/hooks'

export async function generateMetadata () {
  const { getMessages } = useLocale()
  const messages = await getMessages()

  return {
    title: messages.Leads.Header
  }
}

export default function LeadsPage () {
  const t = useTranslations('Leads.Header')

  const title = t('title')

  return (
    <div className='content-container'>
      <Leads.Header title={title} />
      <Leads.Overview.Body />
    </div>
  )
}
