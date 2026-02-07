import { Projects } from '@/components/organisms/App'
import { useLocale } from '@/hooks'

export async function generateMetadata () {
  const { getMessages } = useLocale()

  const messages = await getMessages()

  return {
    title: messages.Project.title,
  }
}

export default function ProjectsPage () {
  return (
    <div className='content-container'>
      <Projects.Header />

      <Projects.Body />
    </div>
  )
}
