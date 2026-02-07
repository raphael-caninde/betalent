import { Onboarding } from '@/components/organisms/App'
import { ProjectsApi } from '@/api'
import { useLocale } from '@/hooks'

export async function generateMetadata ({ params }) {
  const { projectSlug } = params
  const project = await ProjectsApi.show(projectSlug)
  const { getMessages } = useLocale()
  const messages = await getMessages()

  return {
    title: `${messages.ProjectSetting.Data.titleData} (${project?.name})`,
  }
}

export default async function ProjectOnboarding () {
  return (
    <div className='content-container'>
      <Onboarding.Header />
      <div className='content-body'>
        <Onboarding.Body/>
      </div>
    </div>
  )
}
