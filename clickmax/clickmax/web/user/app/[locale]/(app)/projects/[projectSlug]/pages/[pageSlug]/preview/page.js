'use client'

import { useParams, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { useSnapshot } from 'valtio'
import Link from 'next/link'

import { pageActions, pageStore } from '@/store/ducks/page'
import { Button, Icons } from '@/components/atoms'
import { cn } from '@/utils/classnames'

export default function EditorPage () {
  const router = useRouter()
  const { projectSlug, pageSlug } = useParams()

  const [selectedDevice, setSelectedDevice] = useState('desktop')

  const { show: { data, isLoading } } = useSnapshot(pageStore)

  const styles = {
    desktop: 'max-w-full',
    tablet: 'max-w-[768px]',
    mobile: 'max-w-[375px]'
  }

  const devices = [
    { device: 'desktop', icon: <Icons.Desktop/> },
    { device: 'tablet', icon: <Icons.Tablet/> },
    { device: 'mobile', icon: <Icons.Mobile/> },
  ]

  useEffect(() => {
    (async () => {
      pageActions.show({ pageSlug, projectSlug })
    })()
  }, [])

  if (isLoading || !data) {
    return <></>
  }

  return (
    <div className='w-full px-20 h-full pb-20'>
      <header className='flex w-full justify-between items-center py-10'>
        <button onClick={router.back} className='text-base font-bold text-subtitle flex items-center gap-2'>
          <Icons.ArrowLeft className='stroke-subtitle'></Icons.ArrowLeft>
          Voltar
        </button>

        <div className='flex gap-6'>
          {devices.map(({ device, icon }) => {
            return (
              <Button key={device} className={cn('btn-outlined p-2 hover:border-primary-max hover:bg-[#E4ECFF]', { 'border-primary-max bg-[#E4ECFF]': device === selectedDevice })} onClick={() => setSelectedDevice(device)}>
                {icon}
              </Button>
            )
          })}
        </div>

        <Link href={`/projects/${projectSlug}/pages/${pageSlug}/editor`} target='_blank' className='btn btn-primary'>Abrir no editor</Link>
      </header>

      <div className='w-full h-full max-h-[calc(100%-120px)] flex justify-center'>
        <iframe src={`https://${data?.url}`} frameBorder='0' className={cn('w-full h-full transition-all duration-700 rounded border border-solid border-details-line', styles[selectedDevice])}></iframe>
      </div>
    </div>
  )
}
