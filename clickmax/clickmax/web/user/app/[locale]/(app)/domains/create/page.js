import { CreateDomain } from '@/components/organisms/App'
import { useLocale } from '@/hooks'

export async function generateMetadata () {
  const { getMessages } = useLocale()
  const messages = await getMessages()

  return {
    title: messages.CreateDomain.titlePage
  }
}

export default function CreateDomainPage () {
  return (
    <div className='content-container'>
      <CreateDomain.Header />
      <div className='content-section'>
        <CreateDomain.Body />
      </div>
    </div>
  )
}
