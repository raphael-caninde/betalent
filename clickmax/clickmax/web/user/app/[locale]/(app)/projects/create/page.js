import { CreateProject } from '@/components/organisms/App'
import { useLocale } from '@/hooks'

export async function generateMetadata () {
  const { getMessages } = useLocale()
  const messages = await getMessages()

  return {
    title: messages.ProjectCreate.titlePage
  }
}

export default function CreateProjectPage () {
  return (
    <div className='content-container'>
      <CreateProject.Header />
      <div className='content-section'>
        <CreateProject.Body />
      </div>
      <CreateProject.Footer />
    </div>
  )
}
