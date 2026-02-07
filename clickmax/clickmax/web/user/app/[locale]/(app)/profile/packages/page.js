import { Profile } from '@/components/organisms/App'
import { useLocale } from '@/hooks'

export async function generateMetadata () {
  const { getMessages } = useLocale()

  const messages = await getMessages()

  return {
    title: messages.Profile.titlePage,
  }
}

export default function PackagesPage () {
  return (
    <div>
      <Profile.Packages />
    </div>
  )
}
