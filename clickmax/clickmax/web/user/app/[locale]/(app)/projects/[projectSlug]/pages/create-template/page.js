import { CreateTemplatePage } from '@/components/organisms/App'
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
      <CreateTemplatePage.Header />
      <div className='content-body'>
        <CreateTemplatePage.Body />
      </div>
    </div>
  )
}
