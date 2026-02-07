import { Domains } from '@/components/organisms/App'
import { useLocale } from '@/hooks'

export async function generateMetadata () {
  const { getMessages } = useLocale()
  const messages = await getMessages()

  return {
    title: messages.Domains.titlePage
  }
}

export default function DomainsPage () {
  return (
    <div className='content-container'>
      <Domains.Header />
      <div className='content-body'>
        <Domains.Body />
      </div>
    </div>
  )
}
