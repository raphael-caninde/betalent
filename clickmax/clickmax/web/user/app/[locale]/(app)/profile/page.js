import { UserApi } from '@/api'
import { Profile } from '@/components/organisms/App'
import { useLocale } from '@/hooks'

export async function generateMetadata () {
  const { getMessages } = useLocale()

  const messages = await getMessages()

  return {
    title: messages.Profile.titlePage,
  }
}

export default async function ProfilePage () {
  const { user } = await UserApi.getProfile()

  return (
    <>
      <main>
        <Profile.Form
          userId={user.id}
          avatar={user.imageUrl}
          />
      </main>
    </>
  )
}
