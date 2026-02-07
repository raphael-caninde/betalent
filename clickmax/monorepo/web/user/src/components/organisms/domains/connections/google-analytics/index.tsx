import { Button, SectionBox, TextArea } from '@clickmax/ui'
import { useParams } from '@tanstack/react-router'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { useSnapshot } from 'valtio'
import Icons from '@/components/atoms/icons'
import StepsIntegration from '@/constants/steps-integration'
import { useEditDomainMutation } from '@/services/domains/use-domain-mutation'
import { useShowDomainQuery } from '@/services/domains/use-domain-querys'
import { cn } from '@/shared/lib/classnames'
import { appToast } from '@/shared/ui/toast'
import { connectionsActions, connectionsStore } from '@/store/ducks/connections'

export default function GoogleAnalytics() {
  const { t: translations } = useTranslation()
  const t = translations('DomainSetting.Connections.Data.MetaGoogleAnalytics', {
    returnObjects: true,
  })
  const params = useParams({ strict: false })

  const { serviceList } = useSnapshot(connectionsStore)

  const domainId = params?.domainId

  const { data: showDomainData } = useShowDomainQuery({ domainId })
  const { mutateAsync: editDomain } = useEditDomainMutation()

  const currentStep = StepsIntegration.METAGOOGLEANALYTICS

  const { handleSubmit, register } = useForm({
    mode: 'all',
  })

  const onSubmit = handleSubmit(async (data) => {
    const options = { ...showDomainData?.options, ...data }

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
    const options = { ...showDomainData?.options, metaGoogleAnalytics: null }

    await editDomain(
      {
        domainId,
        options,
        projectId: showDomainData?.projectId,
        pageId: showDomainData?.pageId,
      },
      {
        onSuccess: () => {
          appToast.success({
            title: t.Toast.remove,
            description: t.Toast.description,
          })

          connectionsActions.setActive(currentStep, false)
          connectionsActions.setStep(StepsIntegration.LIST_ALL)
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
                alt="Google Analytics"
                src={`/images/logo-connections/${currentStep}.png`}
                className={cn('h-[80px] w-[80px]')}
              />
            </div>
            <div className="flex flex-col">
              <p className="font-bold text-heading">{t.title}</p>
              <ol className="list-decimal pt-2 pl-4 text-sm text-subtitle">
                <li>{t.list1}</li>
                <li>{t.list2}</li>
                <li>{t.list3}</li>
                <li>{t.list4}</li>
                <li>{t.list5}</li>
                <li>{t.list6}</li>
                <li>{t.list7}</li>
              </ol>
            </div>
          </div>
          {serviceList[currentStep as keyof typeof serviceList].isActive &&
          !serviceList[currentStep as keyof typeof serviceList].edit ? (
            <>
              <div className="mt-10 mb-6 flex w-full gap-6">
                <div className="flex w-[128px] min-w-[128px] flex-col">
                  <p className="font-bold text-subtitle">{t.inputLabel}</p>
                </div>
                <div className="h-px border-[#d7dde6] border-t" />
                <div className="flex flex-wrap">
                  <p className="overflow-wrap max-w-[634px] break-words font-bold text-heading">
                    {showDomainData?.options?.metaGoogleAnalytics}
                  </p>
                </div>
              </div>

              <div className="h-px border-[#d7dde6] border-t border-dashed" />

              <div className="mt-6 mb-12 flex justify-end gap-2">
                <Button
                  className="btn btn-outlined"
                  onClick={() => {
                    connectionsActions.setEdit(currentStep, true)
                  }}
                >
                  {t.edit}
                </Button>
                <Button className="btn btn-outlined" onClick={() => void deleteIntegration()}>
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
              <div className="flex flex-col gap-8">
                <div className="mt-8 flex flex-col gap-4">
                  <p className="font-bold text-heading">{t.inputLabel}</p>
                  <TextArea
                    {...register('metaGoogleAnalytics')}
                    maxLength={undefined}
                    defaultValue={showDomainData?.options?.metaGoogleAnalytics}
                    size="medium"
                    id="metatag"
                    placeholder={t.inputPlaceholder}
                  />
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
