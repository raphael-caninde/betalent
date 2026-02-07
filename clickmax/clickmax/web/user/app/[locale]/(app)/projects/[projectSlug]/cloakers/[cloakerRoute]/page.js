import { CloakerSettings } from '@/components/organisms/App'
import { CloakersApi } from '@/api'

export async function generateMetadata ({ params }) {
  const { projectSlug, cloakerRoute } = params
  const cloaker = await CloakersApi.show({ projectSlug, cloakerRoute })

  return {
    title: `Cloaker ${cloaker?.name}`,
  }
}

export default function CloakerSettingPage () {
  return (
    <div className='content-container'>
      <CloakerSettings.Header />
      <div className='mb-page-footer'>
        <CloakerSettings.Body />
      </div>
    </div>
  )
}
