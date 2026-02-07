'use client'

import { userStore } from '@/store/ducks/user'
import { useSnapshot } from 'valtio'
import { useTranslations } from 'next-intl'
import { Icons, Typography } from '@/components/atoms'
import { cn } from '@/utils/classnames'

// import { Modals } from '@/constants'
// import { modalActions } from '@/store/ducks/modal'
// import ModalCategory from './modalCategory'

// Trecho comentado para testes com o chatbase
// export default function ElevioModal ({ category, categoryId, className }) {

export default function ElevioModal ({ category, className }) {
  const t = useTranslations('Components.ElevioModal')
  const { profile } = useSnapshot(userStore)

  if (!profile || typeof window === 'undefined') return <></>

  return (
    <>
      <a rel="noreferrer" href="https://clickmax.elevio.help/" target="_blank"
        className={cn('my-0 mt-20 btn btn-outlined rounded-full mx-auto flex w-max gap-4 justify-between items-center', className)}
      >
        <Icons.HelpCircle className="stroke-primary-900" />
        <Typography.Body size="sm">{t('body')}{category}</Typography.Body>
      </a>
    </>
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
