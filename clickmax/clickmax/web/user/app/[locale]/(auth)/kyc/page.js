import { Kyc } from '@/components/organisms/Auth'

import { useLocale } from '@/hooks'

export async function generateMetadata () {
  const { getMessages } = useLocale()
  const messages = await getMessages()

  return {
    title: messages.Kyc.titlePage,
  }
}

export default async function KycPage () {
  return <Kyc.Body />
}
