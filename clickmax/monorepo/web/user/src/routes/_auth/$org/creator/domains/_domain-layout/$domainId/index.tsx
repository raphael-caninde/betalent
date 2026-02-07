import type { PostmarkDomainSchema } from '@clickmax/hermes-sdk'
import { Badge, Button, Icons, SectionBox } from '@clickmax/ui'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import Dropdown from '@/components/atoms/dropdown'
import Skeleton from '@/components/atoms/skeleton'
import Tooltip from '@/components/atoms/tooltip'
import useCopyToClipboard from '@/hook/use-copy-clipboard'
import useLocale from '@/hook/use-locale'
import useRouterHook from '@/hook/use-router'
import type { Domain } from '@/services/domains/domains-contracts'
import {
  useGetEntriDataMutation,
  useTestConnectionMutation,
  useVerifyDomainMutation,
} from '@/services/domains/use-domain-mutation'
import { useShowDomainQuery } from '@/services/domains/use-domain-querys'
import {
  useGetDnsDomainValuesMutation,
  useGetPostmarkDomainByIdMutation,
  useRegisterDomainMutation,
} from '@/services/hermes/use-hermes-mutation'
import { useUserQuery } from '@/services/user/use-user-query'
import { appToast } from '@/shared/ui/toast'
import {
  openBindDomainModal,
  openDeleteDomainModal,
  openDeleteEmailDomainModal,
  openNewPageModal,
  openUnlinkDomainModal,
} from '@/store/modals/open-modals'

export const Route = createFileRoute('/_auth/$org/creator/domains/_domain-layout/$domainId/')({
  component: Details,
})

interface OnEntriCloseDetail {
  success: boolean
  domain: string
}

function Details() {
  const { t: translations } = useTranslation()
  const t = translations('DomainSetting.Details.Data', { returnObjects: true })

  const navigate = useNavigate()
  const [domainName, setDomainName] = useState('')

  const { domainId } = Route.useParams()
  const { orgSlug } = useRouterHook()

  const { locale } = useLocale()

  const {
    data: showDomainData,
    isPending,
    refetch: refetchShowDomain,
  } = useShowDomainQuery({ domainId })

  const { data } = useUserQuery()
  const profile = data

  const { mutateAsync: getPostmarkDomainById, data: postmarkDomainData } =
    useGetPostmarkDomainByIdMutation()

  const { mutateAsync: getEntriData } = useGetEntriDataMutation()

  const { mutateAsync: verifyDomain } = useVerifyDomainMutation()
  const { mutateAsync: testConnection } = useTestConnectionMutation()

  const { mutateAsync: registerDomain } = useRegisterDomainMutation()
  const { mutateAsync: getDnsDomainValues } = useGetDnsDomainValuesMutation()

  useEffect(() => {
    const checkDomainEmail = async () => {
      await getPostmarkDomainById(
        {
          domainId,
        },
        {
          onSuccess(response) {
            if (
              !response.postmarkVerified &&
              showDomainData?.origin !== 'clickmax' &&
              showDomainData?.status === 'connected'
            ) {
              void verifyDomain(
                {
                  domainId,
                },
                {
                  onSuccess() {
                    void getPostmarkDomainById({ domainId })
                  },
                },
              )
            }
          },
        },
      )
    }

    void checkDomainEmail()
  }, [showDomainData])

  const statusDomain = {
    postmarkVerified: <Badge colorScheme="green">{t.connected}</Badge>,
    postmarkDomainIdApply: <Badge colorScheme="blue">{t.connecting}</Badge>,
    postmarkDomainIdDisconnected: <Badge colorScheme="red">{t.disconnected}</Badge>,
  }

  function verifyEmailStatus(EmailStatus: PostmarkDomainSchema) {
    if (EmailStatus?.postmarkVerified === true) {
      return statusDomain.postmarkVerified
    }
    if (EmailStatus?.postmarkDomainId && EmailStatus.postmarkDomainId > 0) {
      return statusDomain.postmarkDomainIdApply
    }
    return statusDomain.postmarkDomainIdDisconnected
  }

  const onSubmitEmail = (payload: Domain) => {
    setDomainName(payload.name)

    const registerDomainBody = {
      domainId: payload.id,
      returnPathDomain: `pm-bounces.${payload.name}`,
    }

    const subdomain = !payload.options?.ip ? showDomainData?.name.split('.')[0] : 'www'

    const isDisconnected =
      postmarkDomainData?.postmarkDomainId === 0 && !postmarkDomainData.postmarkVerified
    isDisconnected
      ? void registerDomain(registerDomainBody, {
          onSuccess(response) {
            void getEntriData(
              {
                subdomain: subdomain || '',
                project: payload.projectId,
              },
              {
                onSuccess(entriResponse) {
                  window.entri.showEntri({
                    ...entriResponse.data,
                    prefilledDomain: payload.name,
                    dnsRecords: [
                      {
                        type: 'TXT',
                        host: response.DKIMHost,
                        value: response.DKIMTextValue,
                        ttl: 300,
                      },
                      {
                        type: 'CNAME',
                        host: response.ReturnPathDomain,
                        value: response.ReturnPathDomainCNAMEValue,
                        ttl: 300,
                      },
                    ],
                    locale,
                  })
                },
              },
            )
          },
        })
      : void getDnsDomainValues(payload.id, {
          onSuccess(response) {
            void getEntriData(
              {
                subdomain: subdomain || '',
                project: payload.projectId,
              },
              {
                onSuccess(entriResponse) {
                  window.entri.showEntri({
                    ...entriResponse.data,
                    prefilledDomain: payload.name,
                    dnsRecords: [
                      {
                        type: 'TXT',
                        host: response.DKIMHost,
                        value: response.DKIMTextValue,
                        ttl: 300,
                      },
                      {
                        type: 'CNAME',
                        host: response.ReturnPathDomain,
                        value: response.ReturnPathDomainCNAMEValue,
                        ttl: 300,
                      },
                    ],
                    locale,
                  })
                },
              },
            )
          },
        })
  }

  const { openTooltip, handleTooltipCopy } = useCopyToClipboard()

  const dropdownOptions = [
    {
      icon: <Icons.Settings width={16} height={16} className="stroke-[#363940]" />,
      name: t.config,
      link: `/${orgSlug}/creator/pages/${showDomainData?.page.slug}/edit-page`,
    },
  ]

  const onReconnectDomain = async (payload: Domain) => {
    if (payload.origin === 'external' && payload.reseller) {
      // globalActions.modal.open({
      //   id: Modals.CONNECT_RESELLER_CLUB,
      //   info: { payload },
      // })
      return
    }

    const subdomain = !payload.options?.ip ? payload.name.split('.')[0] : 'www'

    const response = await getEntriData({
      subdomain: subdomain || '',
      project: payload.projectId,
    })

    window.entri.showEntri({ ...response.data, prefilledDomain: payload.name, locale })
  }

  const onTestConnection = async () => {
    if (showDomainData?.id) {
      await testConnection(
        { domainId: showDomainData?.id },
        {
          onSuccess() {
            appToast.success({
              title: t.Toast.testTitle,
              description: t.Toast.testDescription,
            })
          },
        },
      )
    }
  }

  useEffect(() => {
    function handleOnEntriClose(event: CustomEvent<OnEntriCloseDetail>) {
      if (event.detail.success) {
        appToast.success({
          title: t.Toast.title,
          description: t.Toast.description,
        })

        void getPostmarkDomainById({ domainId })

        return
      }
    }

    if (window && domainName) {
      window.addEventListener('onEntriClose', handleOnEntriClose as EventListener, false)
    }

    return () => {
      if (window) {
        window.removeEventListener('onEntriClose', handleOnEntriClose as EventListener, false)
      }
    }
  }, [domainName])

  useEffect(() => {
    let interval: number | undefined

    if (showDomainData?.status === 'connecting') {
      interval = setInterval(() => {
        refetchShowDomain()
      }, 15000)
    }

    return () => {
      if (interval) clearInterval(interval)
    }
  }, [showDomainData?.status, refetchShowDomain])

  if (isPending) {
    return (
      <div className="mt-[56px] flex w-full flex-wrap gap-14">
        <Skeleton.DomainsIndex className="h-[48px] w-full rounded-[4px]" />
      </div>
    )
  }

  return (
    <div className="flex w-full flex-col gap-8">
      <SectionBox.Assembled title={t.title} subtitle={t.description}>
        <div className="flex w-full flex-col gap-3">
          <div className="flex w-full items-center gap-2 rounded-2xl p-6 shadow-box-shadow">
            <span className="w-full max-w-40 font-bold text-[#989EA4] text-base">{t.project}</span>
            <div className="flex flex-1 items-center justify-between">
              <span className="font-inter font-normal text-[#1F2123] text-base">
                {showDomainData?.projectSlug || '-'}
              </span>
              <div className="flex items-end justify-end empty:hidden">
                {showDomainData?.origin !== 'clickmax' &&
                  showDomainData?.status === 'connected' &&
                  (showDomainData?.projectSlug ? (
                    <Button
                      onClick={() =>
                        void openUnlinkDomainModal(
                          showDomainData.id,
                          showDomainData?.pageId,
                          showDomainData.name,
                        )
                      }
                      className="btn btn-outlined text-xs"
                    >
                      {t.unlink}
                    </Button>
                  ) : (
                    <Button
                      onClick={() =>
                        void openBindDomainModal(
                          showDomainData.id,
                          showDomainData.name,
                          showDomainData?.pageId,
                        )
                      }
                      className="btn btn-outlined text-xs"
                    >
                      {t.bind}
                    </Button>
                  ))}
              </div>
            </div>
          </div>

          <div className="flex w-full items-center gap-2 rounded-2xl p-6 shadow-box-shadow">
            <span className="w-full max-w-40 font-bold text-[#989EA4] text-base">{t.domain}</span>
            <div className="flex flex-1 items-center justify-between">
              <span className="font-inter font-normal text-[#1F2123] text-base">
                {showDomainData?.name || '-'}
              </span>
              {showDomainData &&
                !showDomainData?.projectSlug &&
                showDomainData?.origin !== 'clickmax' && (
                  <div className="flex w-full items-end justify-end">
                    <Button
                      onClick={() =>
                        void openDeleteDomainModal(showDomainData.id, showDomainData.name)
                      }
                      className="btn btn-outlined text-xs"
                    >
                      {t.remove}
                    </Button>
                  </div>
                )}
            </div>
          </div>

          <div className="flex w-full items-center gap-2 rounded-2xl p-6 shadow-box-shadow">
            <span className="w-full max-w-40 font-bold text-[#989EA4] text-base">Status</span>
            <div className="flex flex-1 items-center justify-between">
              {showDomainData?.status &&
                (() => {
                  switch (showDomainData?.status) {
                    case 'connected':
                      return <Badge colorScheme="green">{t.connected}</Badge>
                    case 'connecting':
                      return <Badge colorScheme="blue">{t.connecting}</Badge>
                    case 'disconnected':
                      return <Badge colorScheme="yellow">{t.notFount}</Badge>
                    default:
                      return (
                        <>
                          <Badge colorScheme="red">{t.disconnected}</Badge>
                          <p className="w-full max-w-[400px] text-heading">
                            {t.disconnectedProject}
                          </p>
                        </>
                      )
                  }
                })()}
              {showDomainData?.status === 'disconnected' &&
                showDomainData?.origin !== 'clickmax' && (
                  <div className="flex w-full items-center justify-end gap-3">
                    <Button
                      onClick={() => void onTestConnection()}
                      className="btn btn-outlined text-xs"
                    >
                      {t.test}
                    </Button>
                    <Button
                      onClick={() => void onReconnectDomain(showDomainData)}
                      className="btn btn-outlined text-xs"
                    >
                      {t.reconect}
                    </Button>
                  </div>
                )}
            </div>
          </div>

          <div className="flex w-full items-center gap-2 rounded-2xl p-6 shadow-box-shadow">
            <span className="w-full max-w-40 font-bold text-[#989EA4] text-base">{t.origin}</span>
            <div className="flex flex-1 items-center justify-between">
              <span className="font-inter font-normal text-[#1F2123] text-base">
                {showDomainData?.origin}
              </span>
            </div>
          </div>

          {showDomainData?.origin !== 'clickmax' &&
            postmarkDomainData &&
            showDomainData?.status === 'connected' &&
            profile?.profile.flags?.crmEnabled && (
              <div className="flex w-full items-center gap-2 rounded-2xl p-6 shadow-box-shadow">
                <span className="w-full max-w-40 font-bold text-[#989EA4] text-base">Email</span>
                <div className="flex flex-1 items-center justify-between">
                  <span className="w-full max-w-[460px] px-6 text-black-base">
                    {verifyEmailStatus(postmarkDomainData)}
                  </span>
                  {postmarkDomainData?.postmarkDomainId === 0 ||
                  !postmarkDomainData?.postmarkVerified ? (
                    <div className="flex w-full items-center justify-end gap-3">
                      <Button onClick={() => void onSubmitEmail(showDomainData)}>
                        {t.connect}
                      </Button>
                    </div>
                  ) : (
                    <div className="flex w-full items-center justify-end gap-3">
                      <Button
                        variant="outlined"
                        onClick={() => void openDeleteEmailDomainModal(showDomainData.id)}
                      >
                        {t.removeEmail}
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            )}
        </div>
      </SectionBox.Assembled>

      {showDomainData?.status === 'connected' && showDomainData?.projectSlug && (
        <SectionBox.Assembled title={t.pageHome} subtitle={t.pageInfo}>
          <div className="w-full max-w-[822px]">
            <div className="flex w-full">
              <div className="flex w-full flex-col gap-3">
                <div className="flex w-full items-center gap-2 rounded-2xl p-6 shadow-box-shadow">
                  <span className="w-full max-w-40 font-bold text-[#989EA4] text-base">
                    {t.page}
                  </span>
                  <div className="flex flex-1 items-center justify-between">
                    <span className="font-inter font-normal text-[#1F2123] text-base">
                      {showDomainData?.pageId ? showDomainData?.page.name : '-'}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2 rounded-2xl p-6 shadow-box-shadow">
                  <span className="w-full max-w-40 font-bold text-[#989EA4] text-base">Link</span>

                  <div className="flex w-full items-center justify-start gap-2">
                    <Tooltip message="Copiado" side="bottom" open={openTooltip[0]}>
                      <Icons.Copy
                        width={24}
                        height={24}
                        className="cursor-pointer stroke-[#03A0F0]"
                        onClick={() => handleTooltipCopy(`https://${showDomainData?.name}`)}
                      />
                    </Tooltip>
                    <a
                      className="font-inter font-normal text-[#03A0F0] text-sm"
                      href={`https://${showDomainData?.name}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {`https://${showDomainData?.name}`}
                    </a>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex w-full max-w-[822px] justify-between gap-4 pt-6 pb-6">
              <div className="flex w-full gap-4">
                {showDomainData?.pageId ? (
                  <>
                    <Button
                      onClick={() =>
                        void openNewPageModal({
                          projectId: showDomainData?.projectId,
                          projectSlug: showDomainData?.projectSlug,
                          domainId,
                        })
                      }
                      className="btn btn-outlined text-xs"
                    >
                      {t.replace}
                    </Button>
                    <Button
                      onClick={() =>
                        void navigate({
                          to: `/${orgSlug}/creator/pages/${showDomainData.projectSlug}/${showDomainData?.page.slug}/editor`,
                        })
                      }
                      className="btn btn-outlined text-xs"
                    >
                      {t.edit}
                    </Button>
                  </>
                ) : (
                  <Button
                    variant="ghost"
                    onClick={() =>
                      void openNewPageModal({
                        projectId: showDomainData?.projectId,
                        projectSlug: showDomainData?.projectSlug,
                        domainId,
                      })
                    }
                    className="min-w-full p-4 text-xs"
                  >
                    {t.bindPage}
                  </Button>
                )}
              </div>
              {showDomainData?.pageId && (
                <div className="flex justify-center align-middle">
                  <Dropdown
                    options={dropdownOptions}
                    itemClass="mr-2 w-[200px]"
                    iconClass="stroke-primary-max"
                    buttonClass="flex justify-center items-center ml-2 border rounded w-[48px] h-[36px] px-2"
                  />
                </div>
              )}
            </div>
          </div>
        </SectionBox.Assembled>
      )}
    </div>
  )
}
