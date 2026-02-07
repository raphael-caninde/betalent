import FunnelEditorIframe from '@/components/organisms/App/FunnelEditor/Iframe'
import { useLocale } from '@/hooks'
import { FunnelsApi } from '@/api'

export async function generateMetadata ({ params }) {
  const { projectSlug, funnelPath } = params
  const { name } = await FunnelsApi.show({ projectSlug, funnelPath })
  const { getMessages } = useLocale()
  const messages = await getMessages()

  return {
    title: `${messages.Funnels.titlePage} ${name} (${messages.TemplatePages.titlePage})`,
  }
}

export default function FunnelEditorPage () {
  return <FunnelEditorIframe />
}
