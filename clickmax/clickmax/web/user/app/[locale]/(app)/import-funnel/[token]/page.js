import { ImportFunnel } from '@/components/organisms/App'
import { useLocale } from '@/hooks'

export async function generateMetadata () {
  const { getMessages } = useLocale()
  const messages = await getMessages()

  return {
    title: messages.Funnels.titleImport
  }
}

export default function ImportFunnelTokenPage () {
  return (
    <div className='flex justify-center flex-wrap w-full h-full'>
      <ImportFunnel.Body />
    </div>
  )
}
