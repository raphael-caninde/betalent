import { Button, InternationalPhoneInput, SectionBox, TextArea } from '@clickmax/ui'
import { zodResolver } from '@hookform/resolvers/zod'
import { useParams } from '@tanstack/react-router'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import type { Country, Value as E164Number } from 'react-phone-number-input'
import { useSnapshot } from 'valtio'
import Icons from '@/components/atoms/icons'
import StepsIntegration from '@/constants/steps-integration'
import DomainSchema from '@/schemas/domain'
import { useEditDomainMutation } from '@/services/domains/use-domain-mutation'
import { useShowDomainQuery } from '@/services/domains/use-domain-querys'
import { cn } from '@/shared/lib/classnames'
import { appToast } from '@/shared/ui/toast'
import { connectionsActions, connectionsStore } from '@/store/ducks/connections'

const whatsappIcons = ['whatsapp-green', 'whatsapp-white', 'whatsapp-black']

const getFileNameFromUrl = (url: string): string =>
  url.substring(url.lastIndexOf('/') + 1, url.lastIndexOf('.'))

const option = 'w-full rounded border border-gray-300 p-2 flex items-center justify-center'
const activeOption = 'bg-gray-100 border-primary-800'

export default function Whatsapp() {
  const { t: translations } = useTranslation()
  const t = translations('DomainSetting.Connections.Data.Whatsapp', {
    returnObjects: true,
  })
  const [country, setCountry] = useState<Country>('BR')
  const currentStep = StepsIntegration.WHATSAPP
  const params = useParams({ strict: false })

  const { serviceList } = useSnapshot(connectionsStore)

  const domainId = params?.domainId

  const { data: showDomainData } = useShowDomainQuery({ domainId })
  const { mutateAsync: editDomain } = useEditDomainMutation()
  const whatsappSettings = showDomainData?.options?.whatsapp

  const {
    handleSubmit,
    formState: { errors },
    register,
    watch,
    setValue,
  } = useForm({
    mode: 'all',
    resolver: zodResolver(DomainSchema.whatsappIntegration),
    defaultValues: {
      message: whatsappSettings?.message || '',
      number: whatsappSettings?.number || '',
      icon: whatsappSettings?.iconUrl
        ? getFileNameFromUrl(whatsappSettings?.iconUrl).replace('.png', '')
        : whatsappIcons[0],
      position: whatsappSettings?.position || 'bottom-right',
    },
  })

  const iconName = watch('icon')
  const positionWhatch = watch('position')

  const onSubmit = handleSubmit(async ({ icon, position, ...data }) => {
    const options = {
      ...showDomainData?.options,
      whatsapp: {
        ...data,
        iconUrl: `https://cdn.clickmax.io/images/${icon}.png`,
        position,
      },
    }

    await editDomain(
      {
        domainId,
        options,
        projectId: showDomainData?.projectId,
        pageId: showDomainData?.pageId,
      },
      {
        onSuccess: () => {
          connectionsActions.setEdit(currentStep, false)
          connectionsActions.setActive(currentStep, true)

          appToast.success({
            title: t.Toast.title,
            description: t.Toast.description,
          })
        },
      },
    )
  })

  const deleteIntegration = async () => {
    const options = { ...showDomainData?.options, whatsapp: null }

    await editDomain(
      {
        domainId,
        options,
        projectId: showDomainData?.projectId,
        pageId: showDomainData?.pageId,
      },
      {
        onSuccess: () => {
          connectionsActions.setActive(currentStep, false)
          connectionsActions.setStep(StepsIntegration.LIST_ALL)

          appToast.success({
            title: t.Toast.remove,
            description: t.Toast.description,
          })
        },
      },
    )
  }

  return (
    <div className="w-full max-w-[1104px]">
      <SectionBox.Assembled
        title={
          <button
            type="button"
            className="mb-8 flex gap-2 font-bold text-primary-max text-sm"
            onClick={() => {
              connectionsActions.setStep(StepsIntegration.LIST_ALL)
              connectionsActions.setEdit(currentStep, false)
            }}
          >
            <Icons.Arrow className="stroke-primary-max" />
            <span>{t.return}</span>
          </button>
        }
      >
        <div className="w-full">
          <div className="flex w-full gap-6">
            <div className="flex h-[128px] w-[128px] min-w-[128px] flex-col items-center justify-center rounded border border-[#d7dde6] p-4">
              <img
                alt="whatsapp icon"
                src={`/images/logo-connections/${currentStep}.png`}
                className={cn('h-[80px] w-[80px]')}
              />
            </div>
            <div className="flex flex-col">
              <p className="font-bold text-black-base">{t.title}</p>
              <ol className="list-decimal pt-2 pl-4 text-gray-800 text-sm">
                <li>{t.list1}</li>
                <li>{t.list2}</li>
                <li>{t.list3}</li>
              </ol>
            </div>
          </div>

          {serviceList[currentStep as keyof typeof serviceList].isActive &&
          !serviceList[currentStep as keyof typeof serviceList].edit ? (
            <>
              <div className="mt-10 mb-6 flex w-full gap-6">
                <div className="flex w-[128px] min-w-[128px] flex-col">
                  <p className="font-bold text-gray-800">{t.inputNumber}</p>
                </div>
                <div className="flex flex-wrap">
                  <p className="overflow-wrap max-w-[634px] break-words font-bold text-black-base">
                    {whatsappSettings?.number}
                  </p>
                </div>
              </div>

              <div className="h-px border-[#d7dde6] border-t border-dashed" />

              <div className="mt-6 mb-12 flex justify-end gap-2">
                <Button
                  variant="outlined"
                  onClick={() => {
                    connectionsActions.setEdit(currentStep, true)
                  }}
                >
                  {t.edit}
                </Button>
                <Button variant="outlined" onClick={() => void deleteIntegration()}>
                  {t.delete}
                </Button>
              </div>
            </>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                void onSubmit(e)
              }}
            >
              <div>
                <div className="mt-10">
                  <p className="mb-2 font-bold text-black-base">{t.inputNumber}</p>
                  <InternationalPhoneInput
                    selectedItem={watch('number') as E164Number}
                    setCountry={setCountry}
                    setSelectedItem={(value) => {
                      if (value) {
                        setValue('number', value as string)
                      }
                    }}
                    country={country}
                    hasError={!!errors.number?.message}
                  />
                </div>

                <div className="mt-8">
                  <p className="font-bold text-black-base">{t.inputMessage}</p>
                  <TextArea
                    {...register('message')}
                    maxLength={undefined}
                    defaultValue={showDomainData?.options?.whatsapp?.message}
                    className="mt-2"
                    placeholder={t.inputMessagePlaceholder}
                  />
                </div>

                <div className="mt-8">
                  <p className="mb-2 font-bold text-black-base">{t.inputIcon}</p>

                  <div className="flex w-full gap-2">
                    {whatsappIcons.map((currentIcon) => {
                      const selected = currentIcon === iconName

                      return (
                        <button
                          type="button"
                          key={currentIcon}
                          onClick={() => setValue('icon', currentIcon)}
                          aria-selected={selected}
                          className={cn('max-w-[143px]', option, {
                            [activeOption]: selected,
                          })}
                        >
                          <img
                            alt="whatsapp icon"
                            src={`https://cdn.clickmax.io/images/${currentIcon}.png`}
                            className="h-6 w-6"
                          />
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="mt-8">
                  <p className="mb-2 font-bold text-black-base">{t.inputPosition}</p>

                  <div className="flex w-full gap-2">
                    <button
                      type="button"
                      onClick={() => setValue('position', 'bottom-left')}
                      aria-selected={positionWhatch === 'bottom-left'}
                      className={cn('max-w-max gap-2 font-semibold text-gray-800 text-sm', option, {
                        [activeOption]: positionWhatch === 'bottom-left',
                      })}
                    >
                      <Icons.BottomLeft />
                      {t.bottomLeft}
                    </button>
                    <button
                      type="button"
                      onClick={() => setValue('position', 'bottom-right')}
                      aria-selected={positionWhatch === 'bottom-right'}
                      className={cn('max-w-max gap-2 font-semibold text-gray-800 text-sm', option, {
                        [activeOption]: positionWhatch === 'bottom-right',
                      })}
                    >
                      {t.bottomRight}
                      <Icons.BottomRight />
                    </button>
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <Button
                    variant="outlined"
                    onClick={() => {
                      if (serviceList[currentStep as keyof typeof serviceList].isActive) {
                        return connectionsActions.setEdit(currentStep, false)
                      }
                      connectionsActions.setStep(StepsIntegration.LIST_ALL)
                      connectionsActions.setEdit(currentStep, false)
                    }}
                  >
                    {t.cancel}
                  </Button>
                  <Button type="submit">{t.save}</Button>
                </div>
              </div>
            </form>
          )}
        </div>
      </SectionBox.Assembled>
    </div>
  )
}
