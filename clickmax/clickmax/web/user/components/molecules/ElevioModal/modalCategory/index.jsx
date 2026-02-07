'use client'

import { Modal } from '@/components/molecules'
import { Modals } from '@/constants'
import { modalActions } from '@/store/ducks/modal'
import { useSnapshot } from 'valtio'
import { globalStore } from '@/store'
import { Button, Icons, Spinner } from '@/components/atoms'
import { useEffect } from 'react'
import { elevioActions } from '@/store/ducks/elevio'
import { useTranslations } from 'next-intl'

export default function ModalCategory () {
  const t = useTranslations('Components.ElevioModal')

  const {
    modal: { id, info },
    elevio: { category },
  } = useSnapshot(globalStore)

  const handleClose = () => {
    modalActions.close()
  }

  if (id) {
    window._elev.on('widget:opened', function (_elev) {
      modalActions.close()
    })
  }

  useEffect(() => {
    if (info?.categoryId) {
      elevioActions.getCategory({ categoryId: info?.categoryId })
    }
  }, [info])
  return (
    <Modal open={id === Modals.ELEVIO_CATEGORY} onOpenChange={handleClose}>
      <Modal.Body className='sm:max-w-[623px]'>
        {category?.articles
          ? (
          <>
            <div className='inline-flex gap-2 font-bold pb-8'>
              <p className='text-neutral-700 text-xl font-bold leading-7'>
                {t('title')}
                {info?.category}
              </p>
              <p className='text-slate-300 text-xl font-bold leading-7'>
                ({t('description')}
                {category?.articlesCount})
              </p>
            </div>
            <div className='flex flex-wrap gap-4 pb-4'>
              {category?.articles?.map(
                (article, index) =>
                  index < 5 && (
                    <div
                      key={article.id}
                      className='flex gap-2 cursor-pointer w-full'
                      onClick={() => window._elev.openArticle(article.id)}
                    >
                      <Icons.Article
                        width={24}
                        height={24}
                        className='stroke-[#323232]'
                      />
                      <p className='text-neutral-700 text-base font-medium leading-snug'>
                        {article.title}
                      </p>
                    </div>
                  )
              )}
            </div>
            <a
              href={`https://clickmax.elevio.help/pt-br/categories/${info?.categoryId}`}
              target='_blank'
              className='flex gap-2 cursor-pointer max-w-max items-center'
              rel='noreferrer'
            >
              <p className='font-bold text-[#3F11F5]'>
                {t('more')}
                {info?.category}
              </p>
              <Icons.ArrowRight
                width={20}
                height={20}
                className=' stroke-primary-max'
              />
            </a>
            <Modal.Footer>
              <Button className='btn btn-outlined' onClick={handleClose}>
                {t('close')}
              </Button>
            </Modal.Footer>
          </>
            )
          : (
          <Spinner className='w-6 h-6 m-auto' />
            )}
      </Modal.Body>
    </Modal>
  )
}
