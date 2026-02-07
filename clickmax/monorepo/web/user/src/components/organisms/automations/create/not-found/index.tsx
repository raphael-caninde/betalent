import { EmptyBox } from '@clickmax/ui'
import { Fragment } from 'react/jsx-runtime'
import { useTranslation } from 'react-i18next'
import ElevioModal from '@/components/molecules/elevio-modal'

export default function NotFound() {
  const { t: translations } = useTranslation()
  const t = translations('TemplatesWorkflow.NotFound', { returnObjects: true })

  return (
    <div className="p-12">
      <EmptyBox.Box
        className="mt-0"
        title={
          <span className="-tracking-[0.8px] text-center font-semibold text-[40px] text-black-base leading-[120%]">
            {t.title}
          </span>
        }
        subtitle={
          <span className="-mt-10 -tracking-[0.08px] mb-4 flex max-w-[562px] font-semibold text-base text-gray-700 leading-[130%]">
            {t.description}
          </span>
        }
        button={<Fragment />}
      />

      <ElevioModal category="Templates" />
    </div>
  )
}
