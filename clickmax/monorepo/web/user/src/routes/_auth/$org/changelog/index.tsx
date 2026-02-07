import { createFileRoute } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import LayoutContainer from '@/components/molecules/layout-container'
import { Body } from '@/components/organisms/changelog'

export const Route = createFileRoute('/_auth/$org/changelog/')({
  component: ChangelogPage,
})

function ChangelogPage() {
  const { t: translations } = useTranslation()
  const t = translations('Changelog', { returnObjects: true })

  return (
    <LayoutContainer title={t.changelog} className="m-auto">
      <div className="flex h-full w-full justify-center bg-[#F8F9FA] px-6 pb-24">
        <Body />
      </div>
    </LayoutContainer>
  )
}
