import { SelectIntegration } from '@/components/organisms/App'

import { useLocale } from '@/hooks'

export async function generateMetadata () {
  const { getMessages } = useLocale()
  const messages = await getMessages()

  return {
    title: messages.CreateIntegration.titlePage,
  }
}
export default function SelectIntegrationPage () {
  return (
    <div className='content-container flex flex-col gap-11'>
      <SelectIntegration.Header />
      <SelectIntegration.Body />
    </div>
  )
}
