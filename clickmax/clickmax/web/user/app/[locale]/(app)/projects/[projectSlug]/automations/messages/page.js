import { Automations } from '@/components/organisms/App'
import { ProjectsApi } from '@/api'

export async function generateMetadata ({ params }) {
  const { projectSlug } = params
  const project = await ProjectsApi.show(projectSlug)

  return {
    title: `Automations (${project?.name})`,
  }
}

export default function AutomationsPage () {
  return (
    <div className='content-container'>
      <Automations.Messages.Header />
      <Automations.Messages.Body/>
    </div>
  )
}
