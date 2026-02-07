'use client'

import { Badge, Button, Dropdown, Icons, Skeleton, Tooltip, Typography } from '@/components/atoms'
import { ElevioCategories, Modals } from '@/constants'
import { globalActions, globalStore } from '@/store'
import { modalActions } from '@/store/ducks/modal'
import { useTranslations } from 'next-intl'
import { useParams, useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { useSnapshot } from 'valtio'
import NewPage from './NewPage'
import DeleteModal from './DeleteModal'
import UnlinkModal from './UnlinkModal'
import BindModal from './BindModal'
import Script from 'next/script'
import ConnectResellerClub from './ConnectResellerClub'
import { useCopyToClipboard, useLocale } from '@/hooks'
import { ElevioModal } from '@/components/molecules'
import { emailSettingsActions } from '@/store/ducks/emailSettings'
import { SectionBox } from '@clickmax/ui'
import DeleteEmailModal from './DeleteEmailModal'

export default function Body () {
  const t = useTranslations('DomainSetting.Details.Data')
  const router = useRouter()
  const { domainId } = useParams()
  const { domain } = useSnapshot(globalStore)

  const { locale } = useLocale()

  const {
    emailSettings: { showInfoDomain, configDomain, refetch },
    user: { profile },
  } = useSnapshot(globalStore)

  useEffect(() => {
    globalActions.user.getProfile()
  }, [])

  useEffect(() => {
    globalActions.domain.show({ domainId })
  }, [domain.refetch])

  useEffect(() => {
    const checkDomainEmail = async () => {
      const { response } = await emailSettingsActions.showInfoDomain({ domainId })

      if (!response?.postmarkVerified && domain?.show?.data?.origin !== 'clickmax' && domain?.show?.data?.status === 'connected') {
        const { isSuccess } = await emailSettingsActions.verifyDomain({ domainId })
        if (isSuccess) {
          emailSettingsActions.showInfoDomain({ domainId })
        }
      }
    }

    checkDomainEmail()
  }, [refetch, domain.show])

  const statusDomain = {
    postmarkVerified: <Badge colorScheme="green">{t('connected')}</Badge>,
    postmarkDomainIdApply: <Badge colorScheme="darkBlue">{t('connecting')}</Badge>,
    postmarkDomainIdDisconnected: <Badge colorScheme="red">{t('disconnected')}</Badge>,
  }

  function verifyEmailStatus (data) {
    if (data?.postmarkVerified === true) {
      return statusDomain.postmarkVerified
    }
    if (data?.postmarkDomainId > 0) {
      return statusDomain.postmarkDomainIdApply
    }
    return statusDomain.postmarkDomainIdDisconnected
  }

  const onSubmitEmail = async (selectedDomain) => {
    const registerDomainBody = {
      domainId: selectedDomain.id,
      returnPathDomain: `pm-bounces.${selectedDomain.name}`
    }

    const subdomain = !selectedDomain.options?.ip ? domain?.show?.data?.name.split('.')[0] : 'www'

    const isDisconnected = showInfoDomain?.data?.postmarkDomainId === 0 && !showInfoDomain.data.postmarkVerified
    const { isSuccess, response } = isDisconnected
      ? await globalActions.emailSettings.registerDomain(registerDomainBody)
      : await globalActions.emailSettings.showDnsDomainValues(selectedDomain.id)

    if (isSuccess && response) {
      const entriResponse = await globalActions.domain.getEntriData({ subdomain, project: selectedDomain.projectId })

      window.entri.showEntri({
        ...entriResponse,
        prefilledDomain: selectedDomain.name,
        dnsRecords: [
          {
            type: 'TXT',
            host: response.DKIMHost,
            value: response.DKIMTextValue,
            ttl: 300
          },
          {
            type: 'CNAME',
            host: response.ReturnPathDomain,
            value: response.ReturnPathDomainCNAMEValue,
            ttl: 300
          },
        ],
        locale,
      })
    }
  }

  const { openTooltip, handleTooltipCopy } = useCopyToClipboard()

  const dropdownOptions = [
    {
      icon: (
        <Icons.Settings
          width={16}
          height={16}
          className="stroke-[#363940]"
        />
      ),
      name: t('config'),
      link: `/projects/${domain?.show?.data?.projectSlug}/pages/${domain?.show?.data?.page?.slug}`,
    },
    {
      icon: (
        <Icons.Eyes
          className="stroke-[#363940]"
          width={16}
          height={16}
        />
      ),
      name: t('view'),
      link: `/projects/${domain?.show?.data?.projectSlug}/pages/${domain?.show?.data?.page?.slug}/preview`,
    },
  ]

  const onReconnectDomain = async (domain) => {
    if (domain.origin === 'external' && domain.reseller) {
      globalActions.modal.open({ id: Modals.CONNECT_RESELLER_CLUB, info: { domain } })
      return
    }

    const subdomain = !domain.options?.ip ? domain.name.split('.')[0] : 'www'

    const response = await globalActions.domain.getEntriData({ subdomain, project: domain.projectId })

    window.entri.showEntri({
      ...response,
      prefilledDomain: domain.name,
      locale,
    })
  }

  useEffect(() => {
    function handleOnEntriClose (event) {
      console.log('entri details', event.detail)
      if (event.detail.success) {
        globalActions.toast.open({
          title: t('Toast.title'),
          description: t('Toast.description'),
          type: 'success',
        })

        globalActions.domain.show({ domainId })
        emailSettingsActions.showInfoDomain({ domainId })

        return
      }
      globalActions.toast.open({ type: 'error' })
    }

    if (window && (domain.create.payload || configDomain.payload)) {
      window.addEventListener('onEntriClose', handleOnEntriClose, false)
    }

    return () => {
      if (window) {
        window.removeEventListener('onEntriClose', handleOnEntriClose, false)
      }
    }
  }, [domain.create.payload, configDomain.payload])

  if (domain.show.firstLoading) {
    return (
      <div className="w-full mt-[56px] flex flex-wrap gap-14">
        <Skeleton.DomainsIndex className="w-full h-[48px] rounded-[4px]" />
      </div>
    )
  }

  return (
    <div className='w-full flex flex-col gap-8'>
      <Script
        type="text/javascript"
        src="https://cdn.goentri.com/entri.js"
      ></Script>

      <SectionBox.Assembled title={t('title')} subtitle={t('description')}>
        <div className="w-full">
          <div className="flex w-full pb-6 pr-6 border-b border-dashed">
            <Typography.Body size='sm' className="text-subtitle font-bold w-full max-w-[134px] mt-2">
              {t('project')}
            </Typography.Body>
            <Typography.Body size='sm' className="text-heading mt-2 px-6 w-full max-w-[560px]">
              {domain?.show?.data?.projectSlug}
            </Typography.Body>
            <div className="flex w-full justify-end items-end">
              {(domain?.show?.data?.origin !== 'clickmax' && domain?.show?.data?.status === 'connected') && (
                domain?.show?.data?.projectSlug
                  ? (
                    <Button
                      onClick={() => modalActions.open({
                        id: Modals.UNLINK_DOMAIN,
                        info: {
                          domainId: domain?.show?.data?.id,
                          pageId: domain?.show?.data?.pageId,
                          name: domain?.show?.data?.name,
                        },
                      })}
                      className="btn btn-outlined text-xs">
                      {t('unlink')}
                    </Button>
                    )
                  : (
                    <Button
                      onClick={() => modalActions.open({
                        id: Modals.BIND_DOMAIN,
                        info: {
                          domainId: domain?.show?.data?.id,
                          pageId: domain?.show?.data?.pageId,
                          name: domain?.show?.data?.name,
                        },
                      })}
                      className="btn btn-outlined text-xs">
                      {t('bind')}
                    </Button>
                    )
              )}
            </div>
          </div>
          <div className="flex w-full pb-6 pt-6 pr-6 border-b border-dashed">
            <Typography.Body size='sm' className="text-subtitle font-bold mt-2 w-full max-w-[134px]">
              {t('domain')}
            </Typography.Body>
            <Typography.Body size='sm' className="text-heading mt-2 px-6 w-full max-w-[560px]">
              {domain?.show?.data?.name}
            </Typography.Body>
            {!domain?.show?.data?.projectSlug && domain?.show?.data?.origin !== 'clickmax' && (
              <div className="flex w-full justify-end items-end">
                <Button
                  onClick={() => modalActions.open({
                    id: Modals.DELETE_DOMAIN,
                    info: {
                      domainId: domain?.show?.data?.id,
                      name: domain?.show?.data?.name,
                    },
                  })}
                  className="btn btn-outlined text-xs">
                  {t('remove')}
                </Button>
              </div>
            )}
          </div>
          <div className="flex w-full pr-6 pb-6 pt-6 border-b border-dashed">
            <Typography.Body size='sm' className="text-subtitle font-bold mt-2 w-full max-w-[134px]">
              Status
            </Typography.Body>
            <div className="w-full px-6 max-w-[460px]">
              {domain?.show?.data?.status &&
                (() => {
                  switch (domain.show.data.status) {
                    case 'connected':
                      return <Badge colorScheme="green">{t('connected')}</Badge>
                    case 'connecting':
                      return <Badge colorScheme="darkBlue">{t('connecting')}</Badge>
                    case 'detached':
                      return <Badge colorScheme="yellow">{t('notFount')}</Badge>
                    default:
                      return (
                        <>
                          <Badge colorScheme="red">{t('disconnected')}</Badge>
                          <Typography.Body size='xs' className="text-heading w-full mt-2 max-w-[400px]">{t('disconnectedProject')}</Typography.Body>
                        </>
                      )
                  }
                })()
              }
            </div>
            {domain?.show?.data?.status === 'disconnected' && domain?.show?.data?.origin !== 'clickmax' && (
              <div className="flex w-full justify-end items-center gap-3 !max-w-[193px]">
                <Button
                  onClick={async () => {
                    const response = await globalActions.domain.testConnection(domain?.show?.data?.id)
                    if (response.ok) {
                      globalActions.toast.open({
                        title: t('Toast.testTitle'),
                        description: t('Toast.testDescription'),
                        type: 'success'
                      })
                      globalActions.domain.show({ domainId })

                      return
                    }

                    globalActions.toast.open({ type: 'error' })
                  }}
                  className="w-full text-primary-max text-xs !p-0">
                  {t('test')}
                </Button>
                <Button
                  onClick={() => onReconnectDomain(domain.show.data)}
                  className="text-primary-max text-xs !pr-0">
                  {t('reconect')}
                </Button>
              </div>
            )}
          </div>
          <div className="flex w-full pr-6 pb-6 pt-6 border-b border-dashed">
            <Typography.Body size='sm' className="text-subtitle font-bold mt-2 w-full max-w-[134px]">
              {t('origin')}
            </Typography.Body>
            <Typography.Body size='sm' className="text-heading px-6 mt-2 w-full max-w-[560px]">
              {domain?.show?.data?.origin}
            </Typography.Body>
          </div>
          {(domain?.show?.data?.origin !== 'clickmax' && showInfoDomain?.data && domain?.show?.data?.status === 'connected' && profile?.flags?.crmEnabled) &&
            <div className="flex w-full pr-6 pb-6 pt-6 border-b border-dashed">
              <Typography.Body size='sm' className="text-subtitle font-bold mt-2 w-full max-w-[134px]">
                Email
              </Typography.Body>
              <div className="w-full px-6 max-w-[460px] mt-1">
                {verifyEmailStatus(showInfoDomain?.data)}
              </div>
              {(showInfoDomain?.data?.postmarkDomainId === 0 || !showInfoDomain?.data?.postmarkVerified)
                ? (
                <div className="flex w-full justify-end items-center gap-3 !max-w-[193px]">
                  <Button
                    onClick={() => onSubmitEmail(domain?.show?.data)}
                    className="text-primary-max text-xs !pr-0">
                    {t('connect')}
                  </Button>
                </div>
                  )
                : (
                <div className="flex w-full justify-end items-center gap-3 !max-w-[193px]">
                  <Button
                    onClick={() => modalActions.open({
                      id: Modals.DELETE_DOMAIN_EMAIL,
                      info: {
                        domainId: domain?.show?.data?.id,
                      },
                    })}
                    className="btn btn-outlined text-xs">
                    {t('removeEmail')}
                  </Button>
                </div>
                  )}
            </div>
          }
        </div>
      </SectionBox.Assembled>

      {domain?.show?.data?.status === 'connected' && domain?.show?.data?.projectSlug && (
        <SectionBox.Assembled title={t('pageHome')} subtitle={t('pageInfo')}>
          <div className="w-full max-w-[822px]">
            <div className="flex w-full">
              <div className="flex flex-col w-full">
                <div className="flex w-full pb-6 border-b border-dashed">
                  <Typography.Body size="sm" className="text-subtitle mt-2 w-full max-w-[134px] font-bold">
                    {t('page')}
                  </Typography.Body>
                  <Typography.Body size="sm" className="text-heading mt-2 px-6 w-full max-w-[438px]">
                    {domain?.show?.data?.pageId ? domain?.show?.data?.page.name : '-'}
                  </Typography.Body>
                </div>
                <div className="flex pb-6 pt-6 border-b border-dashed">
                  <Typography.Body size="sm" className="text-subtitle mt-2 w-full max-w-[134px] font-bold">
                    Link
                  </Typography.Body>

                  <div className='flex align-center justify-between w-full px-6 max-w-[438px]'>
                    <a
                      className="text-primary-max font-bold text-sm mt-2"
                      href={`https://${domain?.show?.data?.name}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      https://{domain?.show?.data?.name}
                    </a>
                    <Tooltip message='Copiado' side='bottom' open={openTooltip[0]}>
                      <Icons.Copy width={24} height={24} className="stroke-primary-max cursor-pointer mt-2" onClick={() => handleTooltipCopy(`https://${domain?.show?.data?.name}`)} />
                    </Tooltip>
                  </div>
                </div>
              </div>
              <div className="flex justify-center align-center text-center ml-6 w-[255px]">
                <img src={domain?.show?.data?.page.imageUrl || '/images/default-thumbnail.png'} width={255} height={136} className='rounded w-[255px] h-[136px] object-cover object-top max-w-[255px] max-h-[136px]' />
              </div>
            </div>
            <div className="flex w-full gap-4 pb-6 pt-6 max-w-[822px] justify-between">
              <div className="flex gap-4">
                {domain?.show?.data?.pageId
                  ? (
                    <>
                      <Button
                        onClick={() => modalActions.open({
                          id: Modals.NEW_PAGE_DOMAIN,
                          info: {
                            projectId: domain?.show?.data?.projectId,
                          },
                        })}
                        className="btn btn-outlined text-xs">
                        {t('replace')}
                      </Button>
                      <Button
                        onClick={() => router.push(`/projects/${domain?.show?.data?.projectSlug}/pages/${domain?.show?.data?.page.slug}/editor`)}
                        className="btn btn-outlined text-xs">
                        {t('edit')}
                      </Button>
                    </>
                    )
                  : (
                    <Button
                      onClick={() => modalActions.open({
                        id: Modals.NEW_PAGE_DOMAIN,
                        info: {
                          projectId: domain?.show?.data?.projectId,
                        },
                      })}
                      className="btn btn-outlined text-xs">
                      {t('bindPage')}
                    </Button>
                    )}
              </div>
              {domain?.show?.data?.pageId &&
                <div className="flex align-middle justify-center" >
                  <Dropdown options={dropdownOptions} itemClass='mr-2 w-[200px]' iconClass='stroke-primary-max' buttonClass='flex justify-center items-center ml-2 border rounded w-[48px] h-[36px] px-2' />
                </div>
              }
            </div>

          </div>
        </SectionBox.Assembled>
      )}

      <ElevioModal category="Domínios" categoryId={ElevioCategories.DOMAIN} />
      <NewPage />
      <DeleteModal />
      <UnlinkModal />
      <BindModal />
      <ConnectResellerClub />
      <DeleteEmailModal />
    </div>
  )
}
