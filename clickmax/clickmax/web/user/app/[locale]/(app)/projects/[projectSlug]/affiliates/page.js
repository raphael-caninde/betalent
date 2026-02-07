import { ProjectsApi } from '@/api'
import { AffiliateSettings } from '@/components/organisms/App'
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

export default async function AffiliatesPages ({ params }) {
  return (
    <AffiliateSettings.Body/>
  )
}
