import { Funnels } from '@/components/organisms/App'
import { useLocale } from '@/hooks'
import { ProjectsApi } from '@/api'

export async function generateMetadata ({ params }) {
  const { projectSlug } = params
  const project = await ProjectsApi.show(projectSlug)
  const { getMessages } = useLocale()
  const messages = await getMessages()

  return {
    title: `${messages.Funnels.titlePage} (${project?.name})`,
  }
}

export default function FunnelsPage () {
  return (
      <div className='content-container'>
        <Funnels.Header/>
        <div className='content-body'>
          <Funnels.Body/>
        </div>
      </div>
  )
}
