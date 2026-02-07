import { useUserQuery } from '@/services/user/use-user-query'
import Header from '../../header'

export default function LocalHeader() {
  const { isPending: isPendingProfile } = useUserQuery()

  return (
    <Header
      loading={isPendingProfile}
      title={''}
      subtitle={''}
      description={''}
      actions={undefined}
    />
  )
}
