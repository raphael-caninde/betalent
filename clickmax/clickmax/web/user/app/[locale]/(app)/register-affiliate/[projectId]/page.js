import { RegisterAffiliate } from '@/components/organisms/App'
import { useLocale } from '@/hooks'

export async function generateMetadata () {
  const { getMessages } = useLocale()

  const messages = await getMessages()

  return {
    title: messages.RegisterAffiliate?.titleCreate
  }
}

export default function RegisterAffiliatePage () {
  return (
    <div className="content-container">
      <RegisterAffiliate.Body />
    </div>
  )
}
