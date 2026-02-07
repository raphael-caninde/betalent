import { ProjectSettings } from '@/components/organisms/App'
import { FormKeys } from '@/constants'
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

export default async function ProjectPages ({ params }) {
  const { projectSlug } = params

  return (
    <>
      <div>
        <ProjectSettings.Form slug={projectSlug} />
        <ProjectSettings.Images slug={projectSlug} />
        <ProjectSettings.Footer formKey={FormKeys.EDIT_PROJECT} slug={projectSlug} />
     </div>
    </>
  )
}
