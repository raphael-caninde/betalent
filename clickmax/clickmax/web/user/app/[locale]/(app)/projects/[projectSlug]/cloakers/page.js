import { Cloakers } from '@/components/organisms/App'
import { ProjectsApi } from '@/api'

export async function generateMetadata ({ params }) {
  const { projectSlug } = params
  const project = await ProjectsApi.show(projectSlug)

  return {
    title: `Cloakers (${project?.name})`,
  }
}

export default function CloakersPage () {
  return (
    <div className='content-container'>
      <Cloakers.Header />
      <div className='content-body'>
        <Cloakers.Body />
      </div>
    </div>
  )
}
