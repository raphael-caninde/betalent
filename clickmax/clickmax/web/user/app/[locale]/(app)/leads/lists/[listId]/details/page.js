import { ListDetails } from '@/components/organisms/App'
import { useLocale } from '@/hooks'

export async function generateMetadata () {
  const { getMessages } = useLocale()
  const messages = await getMessages()

  return {
    title: messages.ListDetails.Header
  }
}

export default function ListDetailsPage () {
  return (
    <div className='content-container'>
      <ListDetails.Header />
      <ListDetails.Body />
    </div>
  )
}
