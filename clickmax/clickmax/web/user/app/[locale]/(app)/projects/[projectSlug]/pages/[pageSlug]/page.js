'use client'

import { EditTemplatePage, PagesProperties } from '@/components/organisms/App'
import { useSnapshot } from 'valtio'
import { userStore } from '@/store/ducks/user'

export default function PagesPropertiesPage () {
  const { profile } = useSnapshot(userStore)

  return (
    <div className="content-container">
      {profile?.template
        ? (
        <>
          <EditTemplatePage.Header />
          <EditTemplatePage.Body />
        </>
          )
        : (
        <>
          <PagesProperties.Header />

          <PagesProperties.Data />
        </>
          )}
    </div>
  )
}
