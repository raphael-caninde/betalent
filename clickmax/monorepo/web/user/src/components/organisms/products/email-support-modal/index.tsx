import { Button, Icons, Input, Label, Modal } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { useTranslation } from 'react-i18next'
import { useSheet } from '@/hook/use-sheet'
import ProductSchema from '@/schemas/product'
import {
  useCreateSupportEmailMutation,
  useResendSupportEmailValidationMutation,
  useValidateSupportEmailMutation,
} from '@/services/products/use-products-mutation'
import { useGetListSupportEmailQuery } from '@/services/products/use-products-query'
import { useUserQuery } from '@/services/user/use-user-query'
import { cn } from '@/shared/lib/classnames'

export type EmailSupportModalProps = {
  onSelectedEmailId: (supportEmailId: string, supportEmail: string) => void
  supportEmail?: string
}

export const EmailSupportModal = NiceModal.create(
  ({ onSelectedEmailId, supportEmail }: EmailSupportModalProps) => {
    const { t: translations } = useTranslation()
    const t = translations('Product.EmailSupport', { returnObjects: true })
    const { close, visible } = useSheet()
    const [step, setStep] = useState<'selectEmail' | 'addEmail' | 'validateEmail'>('selectEmail')
    const { data: profile } = useUserQuery()
    const { data: allSupportEmails } = useGetListSupportEmailQuery()
    const { mutate: createSupportEmail } = useCreateSupportEmailMutation()
    const { mutate: validateSupportEmail } = useValidateSupportEmailMutation()
    const { mutate: resendSupportEmailValidation } = useResendSupportEmailValidationMutation()
    const [selectedEmailId, setSelectedEmailId] = useState<string>('default')

    useEffect(() => {
      if (supportEmail) {
        if (supportEmail === profile?.profile.email) {
          setSelectedEmailId('default')
        } else {
          setSelectedEmailId(
            (allSupportEmails ?? []).find((email) => email.email === supportEmail)?.id ?? 'default',
          )
        }
      }
    }, [supportEmail, profile?.profile.email, allSupportEmails])

    const {
      handleSubmit: handleSubmitValidateEmail,
      register: registerValidateEmail,
      setValue: setValueValidateEmail,
      formState: { errors: errorsValidateEmail },
    } = useForm({
      resolver: zodResolver(ProductSchema.validateEmailSupport),
      mode: 'all',
    })

    const {
      handleSubmit: handleSubmitAddEmail,
      register: registerAddEmail,
      setValue: setValueAddEmail,
      watch: watchAddEmail,
      formState: { errors: errorsAddEmail },
    } = useForm({
      resolver: zodResolver(ProductSchema.addEmailSupport),
      mode: 'all',
    })

    const handleClose = () => {
      setStep('selectEmail')
      close()
    }

    const handleResendSupportEmailValidation = (emailId: string) => {
      resendSupportEmailValidation(
        {
          resendSupportEmailValidationBody: {
            offerSupportEmailId: emailId,
          },
        },
        {
          onSuccess: () => {
            toast.success(t.Form.Email.success)
            setValueValidateEmail('token', '')
            setStep('validateEmail')
          },
        },
      )
    }

    const onSubmitAddEmail = handleSubmitAddEmail(async (data) => {
      const isEmailAlreadyExists = (allSupportEmails ?? []).find(
        (email) => email.email === data.email,
      )

      if (isEmailAlreadyExists) {
        if (isEmailAlreadyExists.verifiedAt) {
          toast.error(t.Form.Email.alreadyExists)
        } else {
          setValueAddEmail('email', data.email)
          handleResendSupportEmailValidation(isEmailAlreadyExists.id)
        }

        return
      }

      createSupportEmail(
        {
          createSupportEmailBody: {
            email: data.email,
          },
        },
        {
          onSuccess: () => {
            toast.success(t.Form.Email.success)
            setStep('validateEmail')
          },
        },
      )
    })

    const onSubmitValidateEmail = handleSubmitValidateEmail(async (data) => {
      validateSupportEmail(
        {
          validateSupportEmailBody: {
            token: data.token,
          },
        },
        {
          onSuccess: () => {
            setStep('selectEmail')
          },
        },
      )
    })

    const handleChangeEmail = () => {
      if (selectedEmailId === 'default') {
        onSelectedEmailId(selectedEmailId, profile?.profile.email ?? '')
      } else {
        const isVerified = (allSupportEmails ?? []).find(
          (email) => email.id === selectedEmailId,
        )?.verifiedAt

        if (isVerified) {
          onSelectedEmailId(
            selectedEmailId,
            (allSupportEmails ?? []).find((email) => email.id === selectedEmailId)?.email ?? '',
          )
        } else {
          setValueAddEmail(
            'email',
            (allSupportEmails ?? []).find((email) => email.id === selectedEmailId)?.email ?? '',
          )
          handleResendSupportEmailValidation(selectedEmailId)

          return
        }
      }

      close()
    }

    const Component = {
      selectEmail: (
        <>
          <Button
            variant="ghost"
            size="small"
            className="flex w-full max-w-none items-center justify-center gap-4"
            onClick={() => setStep('addEmail')}
          >
            <Icons.Plus />
            <span>{t.addEmail}</span>
          </Button>

          <div className="flex w-full flex-col gap-6">
            <span className="text-left font-bold font-plus-jakarta-sans text-[#1F2123] text-xl">
              {t.selectEmail}
            </span>
          </div>

          <div className="flex max-h-[414px] flex-col gap-2 overflow-y-auto p-px pr-2.5">
            <label
              key="default"
              className={cn(
                'flex min-h-[52px] cursor-pointer items-center gap-2 rounded-xl bg-[#FAFAFA] px-5 py-3.5 shadow-[0px_1px_1px_0px_rgba(0,0,0,0.04),_0px_0px_0px_1px_rgba(0,0,0,0.02)] outline-1 outline-[#000]/[0.04] outline-offset-[-1px]',
                {
                  'bg-[#EFF1F2]/80 shadow-[inset_0px_2px_0px_0px_rgba(253,255,251,1.00)] outline-[#DCE1E4]':
                    selectedEmailId === 'default',
                },
              )}
            >
              <div className="flex w-full flex-1 items-center gap-2">
                <input
                  type="radio"
                  name="supportEmail"
                  value="default"
                  checked={selectedEmailId === 'default'}
                  onChange={() => {
                    setSelectedEmailId('default')
                  }}
                  className="cursor-pointer accent-[#1F2123]"
                />
                <span className="font-inter font-normal text-[#1F2123] text-base leading-tight">
                  {profile?.profile.email}
                </span>
              </div>

              <div className="inline-flex items-center justify-center rounded-full bg-[#B4E7FF] px-3 py-2">
                <span className="text-center font-inter font-medium text-[#065BA5] text-[10px] leading-none tracking-tight">
                  {t.defaultEmail}
                </span>
              </div>
            </label>
            {allSupportEmails?.map((email) => (
              <label
                key={email.id}
                className={cn(
                  'flex min-h-[52px] cursor-pointer items-center gap-2 rounded-xl bg-[#FAFAFA] px-5 py-3.5 shadow-[0px_1px_1px_0px_rgba(0,0,0,0.04),_0px_0px_0px_1px_rgba(0,0,0,0.02)] outline-1 outline-[#000]/[0.04] outline-offset-[-1px]',
                  {
                    'bg-[#EFF1F2]/80 shadow-[inset_0px_2px_0px_0px_rgba(253,255,251,1.00)] outline-[#DCE1E4]':
                      selectedEmailId === email.id,
                  },
                )}
              >
                <input
                  type="radio"
                  name="supportEmail"
                  value={email.id}
                  checked={selectedEmailId === email.id}
                  onChange={() => {
                    setSelectedEmailId(email.id)
                  }}
                  className="cursor-pointer accent-[#1F2123]"
                />
                <span className="font-inter font-normal text-[#1F2123] text-base leading-tight">
                  {email.email}
                </span>
              </label>
            ))}
          </div>

          <Button type="button" className="w-full self-end" onClick={handleChangeEmail}>
            {t.changeEmail}
          </Button>
        </>
      ),
      addEmail: (
        <>
          <span className="text-left font-bold font-plus-jakarta-sans text-[#1F2123] text-xl">
            {t.addEmail}
          </span>

          <form
            onSubmit={(e) => {
              e.preventDefault()
              void onSubmitAddEmail(e)
            }}
            className="flex w-full flex-col gap-6"
          >
            <div className="flex w-full flex-col gap-2">
              <Label
                htmlFor="email"
                className="text-left font-plus-jakarta-sans text-[#828282] text-sm"
              >
                {t.Form.Email.label}
              </Label>
              <Input.Field
                placeholder={t.Form.Email.placeholder}
                {...registerAddEmail('email')}
                className="w-full"
                error={!!errorsAddEmail.email?.message}
              />
            </div>

            <Button type="submit" className="w-full self-end">
              {t.Form.Email.button}
            </Button>
          </form>
        </>
      ),
      validateEmail: (
        <>
          <span className="text-left font-bold font-plus-jakarta-sans text-[#1F2123] text-xl">
            {t.addEmail}
          </span>

          <span className="text-left font-inter font-normal text-[#989EA4] text-xs leading-tight">
            {t.Form.Otp.title.replace('{email}', watchAddEmail('email'))}
          </span>

          <form
            onSubmit={(e) => {
              e.preventDefault()
              void onSubmitValidateEmail(e)
            }}
            className="flex w-full flex-col gap-6"
          >
            <div className="flex w-full flex-col gap-2">
              <Label
                htmlFor="token"
                className="text-left font-plus-jakarta-sans text-[#828282] text-sm"
              >
                {t.Form.Otp.label}
              </Label>
              <Input.Otp.Content
                id="token"
                {...registerValidateEmail('token')}
                containerClassName="flex w-full"
                maxLength={6}
                placeholder="000000"
                onChange={(e) => {
                  setValueValidateEmail('token', e)
                }}
                error={!!errorsValidateEmail.token?.message}
              >
                <Input.Otp.Group>
                  <Input.Otp.Slot index={0} />
                  <Input.Otp.Slot index={1} />
                  <Input.Otp.Slot index={2} />
                  <Input.Otp.Slot index={3} />
                  <Input.Otp.Slot index={4} />
                  <Input.Otp.Slot index={5} />
                </Input.Otp.Group>
              </Input.Otp.Content>
              <ResendEmailButton
                email={watchAddEmail('email')}
                onResend={() => {
                  const emailObj = (allSupportEmails ?? []).find(
                    (e) => e.email === watchAddEmail('email'),
                  )
                  if (emailObj) {
                    handleResendSupportEmailValidation(emailObj.id)
                  }
                }}
              />
            </div>

            <Button type="submit" className="w-full self-end">
              {t.Form.Email.button}
            </Button>
          </form>
        </>
      ),
    }[step]

    return (
      <Modal.Root open={visible} onOpenChange={handleClose}>
        <Modal.Portal>
          <Modal.Overlay onClick={handleClose} />
          <Modal.Content className="flex max-h-[95vh] w-full max-w-[640px] flex-col items-stretch gap-6 overflow-y-scroll p-10 [-ms-overflow-style:_none] [scrollbar-width:_none] [&::-webkit-scrollbar]:hidden">
            <div className="flex w-full flex-col gap-4">
              <button type="button" onClick={handleClose} className="self-end">
                <Icons.Close />
              </button>
              <div className="flex flex-col gap-2.5">
                <Modal.Title className="text-left font-bold font-plus-jakarta-sans text-3xl text-[#262626]">
                  {t.title}
                </Modal.Title>
                {step !== 'selectEmail' && (
                  <button
                    type="button"
                    className="text-left font-plus-jakarta-sans text-[#00AEFF] text-sm"
                    onClick={() => setStep(step === 'addEmail' ? 'selectEmail' : 'addEmail')}
                  >
                    <span className="text-left font-plus-jakarta-sans text-[#828282] text-sm">
                      {t.back}
                    </span>
                  </button>
                )}
              </div>
            </div>

            <div className="flex h-px w-full bg-[#000]/10" />

            {Component}
          </Modal.Content>
        </Modal.Portal>
      </Modal.Root>
    )
  },
)

function ResendEmailButton({ email, onResend }: { email: string; onResend: () => void }) {
  const { t: translations } = useTranslation()
  const t = translations('Product.EmailSupport', { returnObjects: true })
  const [timer, setTimer] = useState(60)
  const [disabled, setDisabled] = useState(true)
  const intervalRef = useRef<number | null>(null)

  useEffect(() => {
    if (!email) return

    setTimer(60)
    setDisabled(true)

    if (intervalRef.current) clearInterval(intervalRef.current)

    intervalRef.current = setInterval(() => {
      setTimer((prev) => {
        if (prev <= 1) {
          clearInterval(intervalRef.current as number)
          setDisabled(false)
          return 0
        }

        return prev - 1
      })
    }, 1000)

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [email])

  const handleResend = () => {
    setDisabled(true)
    setTimer(60)

    if (intervalRef.current) clearInterval(intervalRef.current)

    intervalRef.current = setInterval(() => {
      setTimer((prev) => {
        if (prev <= 1) {
          clearInterval(intervalRef.current as number)
          setDisabled(false)

          return 0
        }

        return prev - 1
      })
    }, 1000)

    onResend()
  }

  return (
    <button
      type="button"
      className={cn(
        'cursor-pointer self-start p-3 font-inter font-medium text-[#00AEFF] text-xs leading-tight',
        {
          'cursor-not-allowed text-[#989EA4]': disabled,
        },
      )}
      onClick={handleResend}
      disabled={disabled}
    >
      {disabled ? t.Form.Otp.resendTime.replace('{time}', String(timer)) : t.Form.Otp.resend}
    </button>
  )
}
