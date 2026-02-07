'use client'

import { Badge, Button, Icons } from '@clickmax/ui'
import { Skeleton, TooltipIcon } from '@/components/atoms'
import { useTranslations } from 'next-intl'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import Table from '../Table'
import { Modals } from '@/constants'
import InstructionsModal from '../InstructionsModal'
import { globalActions, globalStore } from '@/store'
import { useSnapshot } from 'valtio'
import { useEffect } from 'react'
import { emailMessageActions } from '@/store/ducks/emailMessage'
import DeleteEmailModal from '../DeleteEmailModal'

export default function Body () {
  const t = useTranslations('ConfigEmail.Body')

  const { projectSlug } = useParams()

  const {
    emailMessage: { listAllSenderSignatures }
  } = useSnapshot(globalStore)

  useEffect(() => {
    emailMessageActions.listAllSenderSignatures({ page: 1, perPage: 10 })
  }, [])

  const rows = listAllSenderSignatures?.data?.map((email, index) => [
    {
      item: (
        <div className="w-full min-w-[423px]">
          <p className="text-text-darker text-sm font-medium max-w-[300px] truncate">
            {email.emailAddress}
          </p>
        </div>
      ),
    },
    {
      item: (
        <div className="w-full">
          <p className="text-text-darker text-sm font-medium max-w-[300px] truncate">
            {email.name}
          </p>
        </div>
      ),
    },
    {
      item: (
          <div className="max-w-[300px]">
            {email.confirmed
              ? <Badge colorScheme='green'>{t('connected')}</Badge>
              : <Badge colorScheme='blue'>{t('connecting')}</Badge>
            }
          </div>
      ),
    },
    // {
    //   item: (
    //     <div className="w-full flex items-center justify-center">
    //       {email.status === 'conected' &&
    //         <button type='button'
    //           onClick={() => console.log('verify domain')}
    //           className="flex w-full items-center flex-nowrap h-[30px] justify-center text-white text-sm font-semibold bg-primary-700 rounded-[32px] max-w-[170px]"
    //         >
    //           {t('Table.checkButton')}
    //         </button>
    //       }
    //     </div>
    //   ),
    // },
  ])

  const options = listAllSenderSignatures?.data?.map((email) => {
    const deleteOption = {
      icon: (
        <TooltipIcon title={t('delete')}>
          <Icons.Delete
            className="stroke-primary-800 pointer-events-none"
            width={20}
            height={20}
          />
        </TooltipIcon>
      ),
      name: t('delete'),
      payload: {
        id: Modals.DELETE_EMAIL_SIGNATURE,
        info: {
          id: email.id,
        },
      },
    }

    return [
      deleteOption,
    ].filter(Boolean)
  })

  return (
    <>
      <div className='flex justify-between gap-5'>
        <div className='flex flex-col py-10 px-6 gap-y-10 min-h-[288px] bg-white rounded-2xl'>
          <div className='flex flex-col gap-8'>
            <p className='text-[22px] text-black-base font-semibold leading-[120%]'>{t('title1')}</p>
            <p className='text-sm leading-[150%] text-gray-800'>{t('description1')}</p>
          </div>
          <div className='mt-auto flex justify-between'>
            <Button asChild variant='outlined' className='flex min-w-[240px] items-center justify-center'>
              <Link href='/domains'>
                {t('settingsButton')}
              </Link>
            </Button>
            <button onClick={() => globalActions.modal.open({ id: Modals.INSTRUCTIONS_EMAIL })} type='button' className='flex items-center justify-center px-6 gap-2'>
              <Icons.MessageQuestionCheckmark className='stroke-primary-800' />
              <span className='text-[12px] text-primary-800 font-semibold leading-[120%]'>{t('helpDomains')}</span>
            </button>
          </div>
        </div>
        <div className='flex flex-col py-10 px-6 gap-y-10 min-h-[288px] bg-white rounded-2xl justify-between'>
          <div className='flex flex-col gap-8'>
            <p className='text-[22px] text-black-base font-semibold leading-[120%]'>{t('title2')}</p>
            <p className='text-sm leading-[150%] text-gray-800'>{t('description2')}</p>
          </div>
          <Button asChild className='flex min-w-[240px] items-center justify-center mt-auto'>
            <Link href={`/projects/${projectSlug}/automations/messages/email/create/editor`} >
              {t('createEmail')}
            </Link>
          </Button>
        </div>
        <InstructionsModal />
        <DeleteEmailModal />
      </div>

      {listAllSenderSignatures.firstLoading
        ? (
          <>
            <Skeleton.Table className="w-full h-[600px] max-w-[1436px] rounded-[4px] mt-8" />
          </>
          )
        : (
            <div className="mt-8 rounded-xl">
              <div className='w-full flex items-center justify-between py-5 px-6 bg-white border-b border-gray-200'>
                <p className='text-lg flex items-center font-semibold text-black-base leading-none'>
                  {t('Table.title')}
                </p>
                <Button asChild variant='outlined' className='flex items-center justify-center min-w-[210px] max-w-[210px]'>
                  <Link href={`/projects/${projectSlug}/automations/messages/email/settings/register`}>
                    {t('addNewEmail')}
                  </Link>
                </Button>
              </div>
              <Table rows={rows} options={options} />
            </div>
          )
          }
    </>
  )
}
