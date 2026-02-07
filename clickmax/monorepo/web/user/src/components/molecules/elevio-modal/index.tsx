import { useTranslation } from 'react-i18next'
import Icons from '@/components/atoms/icons'
import { cn } from '@/shared/lib/classnames'

// import { Modals } from '@/constants'
// import { modalActions } from '@/store/ducks/modal'
// import ModalCategory from './modalCategory'

// Trecho comentado para testes com o chatbase
// export default function ElevioModal ({ category, categoryId, className }) {
type ElevioModalProps = {
  category: string
  className?: string
}

export default function ElevioModal({ category, className }: ElevioModalProps) {
  const { t: translations } = useTranslation()
  const t = translations('Components.ElevioModal', { returnObjects: true })

  return (
    <a
      rel="noreferrer"
      href="https://clickmax.elevio.help/"
      target="_blank"
      className={cn(
        'btn cm-btn-ghost mx-auto flex w-max items-center justify-between gap-4 rounded-full py-3 pr-6 pl-3 font-inter font-medium text-[#1F2123] text-sm leading-none',
        className,
      )}
    >
      <Icons.HelpCircle className="h-4 w-4 stroke-[#313335]" />
      {`${t.body} ${category}`}
    </a>
  )

  // Trecho comentado para testes com o chatbase
  // return (
  //   <>
  //     <button
  //       type="button"
  //       className={cn('my-0 mt-20 btn btn-outlined rounded-full mx-auto flex gap-4 justify-between items-center', className)}
  //       onClick={() =>
  //         modalActions.open({
  //           id: Modals.ELEVIO_CATEGORY,
  //           info: { category, categoryId },
  //         })
  //       }
  //     >
  //       <Icons.HelpCircle className="stroke-primary-900" />
  //       <Typography.Body size="sm">{t('body')}{category}</Typography.Body>
  //     </button>
  //     <ModalCategory />
  //   </>
  // )
}
