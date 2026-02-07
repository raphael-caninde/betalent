import { BuyDomain } from '@/components/organisms/App'
import { useLocale } from '@/hooks'

export async function generateMetadata () {
  const { getMessages } = useLocale()
  const messages = await getMessages()

  return {
    title: messages.BuyDomain.titlePage
  }
}

export default function BuyDomainPage () {
  return (
    <div className='content-container'>
      <BuyDomain.Header />
      <div className='content-body'>
        <BuyDomain.Body />
        <BuyDomain.Footer />
      </div>
    </div>
  )
}
