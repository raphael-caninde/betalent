import { CreateCloaker } from '@/components/organisms/App'
import { useLocale } from '@/hooks'

export async function generateMetadata () {
  const { getMessages } = useLocale()
  const messages = await getMessages()

  return {
    title: messages.CreateCloaker.titlePage,
  }
}

export default function CreateCloakerPage () {
  return (
    <div className='content-container'>
      <CreateCloaker.Header />
      <div className='mb-page-footer'>
        <CreateCloaker.Body />
      </div>
    </div>
  )
}
