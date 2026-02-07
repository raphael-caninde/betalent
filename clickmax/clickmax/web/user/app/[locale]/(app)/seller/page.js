import { Seller } from '@/components/organisms/App'
import { useLocale } from '@/hooks'

export async function generateMetadata () {
  const { getMessages } = useLocale()
  const messages = await getMessages()

  return {
    title: messages.Profile.titlePage,
  }
}

export default function SellerPage () {
  return (
    <div className='content-container'>
      <Seller.Header />
      <Seller.Body />
    </div>
  )
}
