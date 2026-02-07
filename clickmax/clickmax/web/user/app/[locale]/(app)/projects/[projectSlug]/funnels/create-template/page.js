import { CreateTemplateFunnel } from '@/components/organisms/App'
import { useLocale } from '@/hooks'

export async function generateMetadata () {
  const { getMessages } = useLocale()
  const messages = await getMessages()

  return {
    title: messages.CreatePage.titlePage,
  }
}

export default function CreateTemplatePagePage () {
  return (
    <div className='content-container'>
      <CreateTemplateFunnel.Header />
      <div className='content-body'>
        <CreateTemplateFunnel.Body />
      </div>
    </div>
  )
}
