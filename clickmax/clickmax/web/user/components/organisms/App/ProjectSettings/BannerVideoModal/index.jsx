'use client'

import { Modals } from '@/constants'
import { useSnapshot } from 'valtio'
import { useTranslations } from 'next-intl'
import { useEffect, useRef } from 'react'
import { globalActions, globalStore } from '@/store'
import { Modal } from '@clickmax/ui'

export default function BannerVideoModal () {
  const t = useTranslations('ProjectSetting.Dashboard')

  const { modal } = useSnapshot(globalStore)

  const handleClose = () => globalActions.modal.close()

  const dataVideos = ['4260fb85-cce0-46a8-b411-5d12a9c158f1']

  const iframeRef = useRef(null)

  useEffect(() => {
    const script = document.createElement('script')
    script.src = 'https://player.pandavideo.com.br/api.js'
    script.async = true
    document.body.appendChild(script)

    script.onload = () => {
      window.onPandaPlayerApiLoad = () => {
        const player = new window.PandaPlayer('panda-player', {
          onReady: () => {
            document.getElementById('play').onclick = () => player.play()
            document.getElementById('pause').onclick = () => player.pause()
          },
        })
      }
      window.onPandaPlayerApiLoad()
    }

    return () => {
      document.body.removeChild(script)
    }
  }, [])

  return (
    <Modal.Root open={modal.id === Modals.DASHBOARD_VIDEO} onOpenChange={handleClose}>
      <Modal.Portal>
        <Modal.Overlay onClick={handleClose} />
        <Modal.Content className='flex w-full max-w-[834px] items-start justify-between rounded-2xl bg-[#0D1F3D] gap-y-12'>
          <span className='text-[22px] text-white leading-[120%] -tracking-[0.44px]'>{t('titleVideoBanner1')}</span>
          <div className='aspect-video w-full h-auto'>
            <iframe
              ref={iframeRef}
              id="panda-player"
              width='998'
              height='561'
              className='w-full h-full border-none'
              src={`https://player-vz-2cdebb25-226.tv.pandavideo.com.br/embed/?v=${dataVideos[0]}`}
              alt='Do zero ao funil de vendas'
              frameBorder='0'
              allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share'
              referrerPolicy='strict-origin-when-cross-origin'
              allowFullScreen
            />
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
}
