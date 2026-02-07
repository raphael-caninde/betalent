'use client'

import { Button, Skeleton } from '@clickmax/ui'
import { useTranslations } from 'next-intl'
import { useParams } from 'next/navigation'
import { useEffect, useMemo } from 'react'
import { useSnapshot } from 'valtio'
import Link from 'next/link'

import { globalActions, globalStore } from '@/store'
import { Icons } from '@/components/atoms'

const importSummaryMap = [
  'email',
  'list',
  'tag',
  'pageFunnel',
  'telegram',
  'whatsapp',
  'affiliateCode',
  'productOffer',
]

export default function Body () {
  const t = useTranslations('CreateWorkflow.Import')
  const tCategory = useTranslations('CreateWorkflow.Categories')
  const { templateId } = useParams()

  const {
    workflow: { show: { data, isLoading, collections } }
  } = useSnapshot(globalStore)

  useEffect(() => {
    globalActions.workflow.show(templateId)
  }, [templateId])

  const collectionsLabels = useMemo(() => {
    return (collections || [])?.map(item => importSummaryMap.includes(item) ? importSummaryMap[item] : null)?.filter(item => item)
  }, [collections])

  return (
    <div className="pl-6">
      {isLoading
        ? (
            <div className="w-full">
              <div className="flex w-full h-full gap-6">
                <div className="w-2/5 flex flex-col">
                  <div className="flex flex-row items-center gap-2">
                    <Skeleton className="w-8 h-8 rounded-full" />
                    <Skeleton className="w-28 h-4 rounded-full" />
                  </div>

                  <div className="flex flex-col gap-2 my-8">
                    <Skeleton className="max-w-[150px] w-full h-4 rounded-full" />
                    <Skeleton className="max-w-[350px] w-full h-11 rounded-full" />
                  </div>

                  <div className="flex flex-col gap-2">
                    <Skeleton className="max-w-[100px] w-full h-4 rounded-full" />
                    <Skeleton className="max-w-[250px] w-full h-4 rounded-full" />
                  </div>

                  <hr className='my-12' />

                  <div className="flex flex-col gap-6">
                    <Skeleton className="max-w-[200px] w-full h-4 rounded-full" />

                    <div className="flex flex-col">
                      <div className='flex gap-1 items-center py-4'>
                        <Skeleton className="w-7 h-7 rounded-full" />
                        <Skeleton className="max-w-[200px] w-full h-4 rounded-full" />
                      </div>
                      <div className='flex gap-1 items-center py-4'>
                        <Skeleton className="w-7 h-7 rounded-full" />
                        <Skeleton className="max-w-[200px] w-full h-4 rounded-full" />
                      </div>
                      <div className='flex gap-1 items-center py-4'>
                        <Skeleton className="w-7 h-7 rounded-full" />
                        <Skeleton className="max-w-[200px] w-full h-4 rounded-full" />
                      </div>
                      <div className='flex gap-1 items-center py-4'>
                        <Skeleton className="w-7 h-7 rounded-full" />
                        <Skeleton className="max-w-[200px] w-full h-4 rounded-full" />
                      </div>
                    </div>
                  </div>

                  <Skeleton className="max-w-[250px] w-full h-9 rounded-full" />
                </div>

                <Skeleton className="w-3/5 h-[610px] rounded-2xl" />
              </div>
            </div>
          )
        : (
            <div className='w-full'>
              <div className="flex w-full h-full gap-6">
                <div className="w-2/5 flex flex-col">
                  <div className="flex flex-row items-center gap-2">
                    <div className='bg-primary-800 flex h-8 min-h-[32px] w-8 min-w-[32px] items-center justify-center rounded-full text-center'>
                      <p className='text-sm font-bold text-white'>
                        CX
                      </p>
                    </div>
                    <span className='text-sm font-medium text-heading font-manrope leading-tight'>
                      {t.rich('createBy', {
                        name: () => 'Clickmax',
                      })}
                    </span>
                  </div>

                  <div className="flex flex-col gap-2 my-8">
                    <p className='text-base font-semibold text-heading font-manrope leading-tight'>
                      {t.rich('totalSteps', {
                        count: () => collectionsLabels?.length,
                      })}
                    </p>

                    <p className='text-sm font-medium text-heading font-manrope leading-tight'>
                      {data.goal ? data.goal : t('noDescription')}
                    </p>
                  </div>

                  <div className="flex flex-col gap-2">
                    <span className='text-base font-semibold text-heading font-manrope leading-tight'>
                      {t('category')}
                    </span>
                    <p className='text-sm font-medium text-[#344054] font-manrope leading-tight'>
                      {tCategory(data?.category)}
                    </p>
                  </div>

                  <hr className='my-12' />

                  <div className="flex flex-col gap-6">
                    <p className='text-base font-semibold font-manrope text-heading leading-tight'>
                      {t('pending')}
                    </p>

                    <div className="flex flex-col">
                      {collectionsLabels?.length === 0 && (
                        <span className="text-sm font-medium text-[#344054] font-manrope leading-tight">
                          {t('notPending')}
                        </span>
                      )}
                      {collectionsLabels?.length > 0 && collectionsLabels?.map(collection => (
                        <div key={collection} className='flex gap-1 items-center py-4'>
                          <Icons.CheckGreen width={26} height={26} className='fill-[#F0F2F8] min-w-[26px]' stroke='#D7DDE6' />
                          <p className='text-xs font-semibold font-manrope text-[#494B4F] leading-tight'>
                            {t(`Summary.${collection}`)}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <Link href={`/import-automation/edit/${data.id}`}>
                    <Button className='max-w-[220px] w-full py-4 px-6 mt-12'>
                      {t('use')}
                    </Button>
                  </Link>
                </div>

                <div className="w-3/5 h-[610px] flex items-center justify-center bg-[#F0F2F8] rounded-2xl">
                  {data?.icon
                    ? (
                        <img
                          src={data?.icon}
                          alt="Preview"
                          className="w-full h-full object-cover rounded-lg"
                        />
                      )
                    : (
                        <div className="flex flex-col w-full h-full gap-4 items-center justify-center">
                          <p className="text-sm text-heading leading-tight text-center">
                            {t('imageNotConfigured')}
                          </p>
                        </div>
                      )
                  }
                </div>
              </div>
            </div>
          )
      }

      {/* <hr className='my-8'/>

      <p className='text-[22px] font-semibold text-black-base pb-8'>{'Mais automações de captação de leads'}</p>

      <div className='w-full flex flex-wrap gap-5'>
        {messagesModel.map((message, index) => (
          <div key={index} className='w-full max-w-[304px] min-h-[340px] bg-white rounded-2xl p-6 flex flex-col justify-between'>
            <div className='w-full flex flex-col gap-4'>
              <div className='w-full flex gap-[14px]'>
                {message.icon}
              </div>
              <p className='text-lg font-semibold text-black-base'>{message.title}</p>
            </div>
            <div className='w-full flex flex-col gap-7 items-start'>
              <p className='text-sm font-semibold text-black-base'>
                {message.description}
              </p>
              <button className="rounded-full bg-white text-black px-10 py-3 flex items-center justify-center border-2 border-black">
                <Link href={`/projects/${projectSlug}/automations/templates/create`} className='text-xs font-medium text-black'>Selecionar</Link>
              </button>
            </div>
          </div>
        ))}
      </div> */}
    </div>
  )
}
