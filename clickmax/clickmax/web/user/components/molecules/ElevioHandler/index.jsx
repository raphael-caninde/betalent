'use client'
import { useSnapshot } from 'valtio'
import { react as Elevio } from 'elevio'
import { userStore } from '@/store/ducks/user'
import { useRouter } from '@/hooks'

export default function ElevioHandler () {
  const { profile } = useSnapshot(userStore)

  const {
    isFunnelEditor,
  } = useRouter()

  if (!profile || typeof window === 'undefined' || isFunnelEditor) {
    return <></>
  }

  return (
    <Elevio
      user={{
        first_name: profile?.firstName,
        last_name: profile?.lastName,
        email: profile?.email,
        registered_at: new Date(profile?.createdAt).getTime(),
        user_hash: profile?.hash,
      }}
      accountId={process.env.NEXT_PUBLIC_ELEVIO_ID}
    />
  )
}
