import { PagesProperties } from '@/components/organisms/App'
import { useLocale } from '@/hooks'
import { PagesApi } from '@/api'

export async function generateMetadata ({ params }) {
  const { projectSlug, pageSlug } = params
  const page = await PagesApi.show({ projectSlug, pageSlug })
  const { getMessages } = useLocale()
  const messages = await getMessages()

  return {
    title: `${messages.PagesProperties.titlePage} ${page?.name} (${messages.PagesProperties.Script.titlePage})`,
  }
}

export default function PagesPropertiesScriptPage () {
  return (
    <div className='content-container'>
      <PagesProperties.Header />
      <PagesProperties.Script />
    </div>
  )
}
