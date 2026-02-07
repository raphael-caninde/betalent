import { Pages } from '@/components/organisms/App'
import { useLocale } from '@/hooks'
import { ProjectsApi } from '@/api'

export async function generateMetadata ({ params }) {
  const { projectSlug } = params
  const project = await ProjectsApi.show(projectSlug)
  const { getMessages } = useLocale()
  const messages = await getMessages()

  return {
    title: `${messages.Pages.titlePage} (${project?.name})`,
  }
}

export default async function PagesPage () {
  return (
    <div className='content-container'>
      <Pages.Header />
      <div className='content-body'>
        <Pages.Body />
      </div>
    </div>
  )
}
