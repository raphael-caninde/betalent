import { Offer } from '@/components/organisms/App'
import { useLocale } from '@/hooks'

export async function generateMetadata () {
  const { getMessages } = useLocale()
  const messages = await getMessages()

  return {
    title: messages.Offer.Metadata.title
  }
}

export default function OfferPage () {
  return (
    <div className='flex justify-center flex-wrap w-full h-full'>
      <Offer.Body />
    </div>
  )
}
