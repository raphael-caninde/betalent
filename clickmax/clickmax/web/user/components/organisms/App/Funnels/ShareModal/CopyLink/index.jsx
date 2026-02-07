import { Checkbox, Icons, Label, Tooltip } from '@/components/atoms'
import { Modal } from '@/components/molecules'
import { useCopyToClipboard, useErrors } from '@/hooks'
import { globalActions, globalStore } from '@/store'
import { cn } from '@/utils/classnames'
import { Button, Input } from '@clickmax/ui'
import { useTranslations } from 'next-intl'
import { useParams } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { useSnapshot } from 'valtio'
import { z } from 'zod'

function parseEmails (emails = '') {
  return emails.split(',').map(email => email.trim())
}

export default function CopyLink () {
  const t = useTranslations('Funnels.Share')

  const { projectSlug } = useParams()

  const errorMessages = useTranslations('Error')

  const { getMessage } = useErrors(errorMessages)

  const {
    shareFunnel: share,
    funnel: { show: { data: funnel }, edit },
    modal: { info: funnelPath }
  } = useSnapshot(globalStore)

  const [emails, setEmails] = useState('')
  const [emailInvalid, setEmailInvalid] = useState(false)
  const [sent, setSent] = useState(false)
  const sentTimeoutRef = useRef(null)

  const [checked, setChecked] = useState(undefined)
  const [editMode, setEditMode] = useState(false)
  const [sharedName, setSharedName] = useState('')

  const link = typeof window === 'undefined' ? '' : `${window.location.protocol}//${window.location.host}/import-funnel/${share.token || funnel?.token}`

  const { openTooltip, handleTooltipCopy } = useCopyToClipboard()

  async function handleSend () {
    const { isSuccess, error } = await globalActions.shareFunnel.sendEmails({ projectSlug, funnelPath: funnel.path, emails: parseEmails(emails) })

    if (isSuccess) {
      setEmails('')
      setSent(true)
      sentTimeoutRef.current = setTimeout(() => {
        setSent(false)
      }, 2500)

      return
    }

    globalActions.toast.open({ type: 'error', description: getMessage(error?.code, error?.field) })
  }

  useEffect(() => {
    if (funnel && typeof checked === 'undefined') {
      setChecked(funnel.uniqueShare)
    }
  }, [funnel])

  const funnelName = funnel?.sharedName || funnel?.name

  useEffect(() => {
    setSharedName(funnelName)
  }, [funnelName])

  return (
    <>
      <Modal.Title className="text-heading font-bold">{t('title')}</Modal.Title>
      <Modal.Subtitle className="!text-subtitle !text-sm">
      {t('subtitle')}      </Modal.Subtitle>

      <Modal.Content className="mt-6">
        <Label className="flex items-center gap-2">{t('label')}
          <span
            className='text-primary-max text-xs cursor-pointer'
            role='button'
            onClick={() => setEditMode(current => !current)}
          >
            {editMode ? t('cancel') : t('edit')}
          </span>
        </Label>
        {editMode
          ? (
            <div className='flex gap-6'>
              <Input.Field value={sharedName} onChange={e => setSharedName(e.target.value)} className="py-[11px]" />
              <Button className="btn-primary"
                onClick={async () => {
                  const { response, error } = await globalActions.funnel.edit({ ...funnel, publishTemplate: funnel.template, funnelPath, projectSlug, sharedName })

                  if (!response) {
                    return globalActions.toast.open({ type: 'error', description: getMessage(error?.code, error?.field) })
                  }

                  setEditMode(false)
                }}
              >
                {t('save')}
              </Button>
            </div>
            )
          : <p>{funnelName}</p>}

        <div className="mt-6">
          <Label>{t('link')}</Label>
          <div className='flex items-center gap-6 w-full'>
            <p data-cy="link-url" className='btn btn-outlined bg-gray-300 w-full'>{link}</p>

            <Tooltip message={openTooltip[0] ? t('linkInfo') : t('linkCopy') } open={openTooltip[0] || undefined}>
                <Icons.Copy className="stroke-primary-800 h-8 w-8 cursor-pointer" onClick={() => handleTooltipCopy(link)}></Icons.Copy>
            </Tooltip>

          </div>
        </div>

        <Checkbox
          id="uniqueShare"
          checked={checked}
          containerClass="mt-6"
          label={t('linkLabel')}
          disabled={edit?.isLoading}
          onCheckedChange={async (checked) => {
            const { response, error } = await globalActions.funnel.edit({ ...funnel, uniqueShare: checked, funnelPath, projectSlug, publishTemplate: funnel.template, })

            if (response) {
              setChecked(response.uniqueShare)

              return
            }

            globalActions.toast.open({ type: 'error', description: getMessage(error?.code, error?.field) })
          }}
        />

        <div className='my-6 h-[1px] bg-[#B7C2D2]' />

        <p className='text-base font-bold'>{t('emailTitle')}</p>
        <p className='text-sm font-medium text-subtitle'>{t('emailLabel')}</p>

        <div className='flex mt-6 gap-6 items-center'>
          <Input.Field value={emails} name="email" type="email" placeholder="example@email.com, example@email.com" className="py-3" onChange={(e) => {
            const value = e.target.value

            setEmails(value)

            const emailsToValidate = parseEmails(value)
            const emailSchema = z.string().email()
            emailsToValidate.forEach((email) => {
              try {
                emailSchema.parse(email)
                setEmailInvalid(false)
              } catch (error) {
                setEmailInvalid(true)
              }
            })
          }} />

          <Tooltip message={sent ? t('sent') : t('send') } open={sent || undefined}>
            <Icons.Send className={cn('stroke-primary-800 h-8 w-8', (emailInvalid || emails.length === 0) && 'cursor-not-allowed pointer-events-none')} onClick={handleSend} />
          </Tooltip>
        </div>
      </Modal.Content>
    </>
  )
}
