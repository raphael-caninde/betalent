'use client'

import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { cn } from '@/utils/classnames'
import { useRouter } from '@/hooks'
import ProjectDropdown from './ProjectDropdown'
import { useSnapshot } from 'valtio'
import { useEffect, useState } from 'react'
import { projectActions } from '@/store/ducks/project'
import { globalActions, globalStore } from '@/store'
import { Sidebar as SidebarDS, Icons as IconsDS, Box } from '@clickmax/ui'
import { motion, AnimatePresence } from 'framer-motion'
import { Icons } from '@/components/atoms'
import { initializePendo } from '@/utils/pendo'
import { hideAlertStorageKey } from './AlertWAInstancesModal'
import { Modals } from '@/constants'

const className = {
  'base-sidebar': 'shadow-custom-shadow absolute h-screen w-[120px] overflow-hidden bg-white py-8 pl-6 transition-all duration-500 ease-in data-[open="true"]:w-[304px]',
  'menu-icons': 'stroke-black-base text-black-base h-6 min-h-[24px] w-6 min-w-[24px] transition-all duration-500 group-hover:!stroke-gray-700',
  activeLink: 'stroke-primary-800 text-primary-800 group-hover:!text-primary-600 group-hover:!stroke-primary-600',
  'open-svg': 'w-0 overflow-hidden transform transition-all duration-500 data-[animated="true"]:w-full',
  'open-text': 'text-sm flex flex-nowrap max-h-[24px] font-semibold leading-[19px] text-black-base -translate-x-40 transform transition-all duration-500 data-[animated="true"]:visible data-[animated="true"]:translate-x-0 group-hover:!text-gray-700',
  'open-select': 'text-sm font-semibold leading-[19px] text-black-base invisible -translate-x-20 transform transition-all duration-500 overflow-ellipsis whitespace-nowrap data-[animated="true"]:visible data-[animated="true"]:translate-x-0',
}

export default function Sidebar () {
  const t = useTranslations('Sidebar')

  const [sidebarIsOpen, setSidebarIsOpen] = useState(false)

  const getProfile = async () => {
    const { isSuccess, profile, access } = await globalActions.user.getProfile()

    if (isSuccess && !profile.uxAssociatesProject && !access?.mainPlanType === 'freemium') {
      globalActions.affiliates.duplicateConfig({ hash: 'cx-associados-ux' })
    }

    if (isSuccess && profile) {
      initializePendo(profile, access)
    }
  }

  useEffect(() => {
    getProfile()

    const hideAlert = localStorage.getItem(hideAlertStorageKey)

    if (!hideAlert) globalActions.modal.open({ id: Modals.ALERT_WA_INSTANCES_MODAL })
  }, [])

  const {
    project: {
      refetch,
      allProjectList: { data, firstLoading },
      projectSelected,
    },
    user: { profile, access },
  } = useSnapshot(globalStore)

  const projects = data ?? []

  const {
    isLeads,
    isDomains,
    isFunnels,
    isCloakers,
    isPages,
    isAutomations,
    isFunnelEditor,
    isPageEditor,
    isPagePreview,
    isImportFunnel,
    isImportWorkflow,
    isOffer,
    isIntegrations,
    isProjectDashboard,
    isSales,
    isAffiliates,
    isWorkflowEditor,
    isWorkflowEditorImport,
    isRegisterAffiliate,
    isMarketplace,
    isPartner,
    isMemberArea,
  } = useRouter()

  useEffect(() => {
    projectActions.allProjectList()
    projectActions.setRefetch(false)
  }, [refetch])

  useEffect(() => {
    globalActions.checkout.plans()
  }, [])

  if (isFunnelEditor || isPageEditor || isPagePreview || isImportFunnel || isImportWorkflow || isOffer || isWorkflowEditor || isWorkflowEditorImport || isRegisterAffiliate) {
    return <></>
  }

  const firstMenuItems = [
    {
      title: t('products'),
      link: `/projects/${projects.find(data => projectSelected === data.id)?.slug}/edit/dashboard`,
      icon: <IconsDS.Dashboard className={cn(className['menu-icons'], {
        [className.activeLink]: isProjectDashboard,
      })} />,
      active: isProjectDashboard,
    },
    {
      title: t('funnels'),
      link: `/projects/${projects.find(data => projectSelected === data.id)?.slug}/funnels`,
      icon: <IconsDS.Funnel className={cn(className['menu-icons'], {
        [className.activeLink]: isFunnels,
      })} />,
      active: isFunnels,
    },
    {
      title: t('pages'),
      link: `/projects/${projects.find(data => projectSelected === data.id)?.slug}/pages`,
      icon: <IconsDS.Pages className={cn(className['menu-icons'], {
        [className.activeLink]: isPages,
      })} />,
      active: isPages,
    },
    {
      title: t('cloakers'),
      link: `/projects/${projects.find(data => projectSelected === data.id)?.slug}/cloakers`,
      icon: <IconsDS.Cloaker className={cn(className['menu-icons'], {
        [className.activeLink]: isCloakers,
      })} />,
      active: isCloakers,
    },
    {
      title: t('automations'),
      link: `/projects/${projects.find(data => projectSelected === data.id)?.slug}/automations`,
      icon: <Icons.Automations stroke='currentColor' className={cn(className['menu-icons'], {
        [className.activeLink]: isAutomations,
      })} />,
      active: isAutomations,
    }
  ].filter(Boolean)

  const secondMenuItems = [
    {
      title: t('sales'),
      link: '/sales',
      icon: <Icons.Sales className={cn(className['menu-icons'], {
        [className.activeLink]: isSales,
      })} />,
      active: isSales,
    },
    profile?.flags?.membersAreaEnabled && {
      title: t('membersArea'),
      link: '/members-area',
      icon: <Icons.MembersArea className={cn(className['menu-icons'], {
        [className.activeLink]: isMemberArea,
      })} />,
      active: isMemberArea
    },
    profile?.flags?.crmEnabled && {
      title: t('leads'),
      link: '/leads',
      icon: <IconsDS.Leads className={cn(className['menu-icons'], {
        [className.activeLink]: isLeads,
      })} />,
      active: isLeads,
    },
    profile?.flags?.affiliatesEnabled && {
      title: t('affiliates'),
      link: '/affiliates',
      icon: <Icons.Affiliates className={cn(className['menu-icons'], {
        [className.activeLink]: isAffiliates,
      })} />,
      active: isAffiliates,
    },
    {
      title: t('integrations'),
      link: '/integrations',
      icon: <IconsDS.Webhooks className={cn(className['menu-icons'], {
        [className.activeLink]: isIntegrations,
      })} />,
      active: isIntegrations,
    },
    {
      title: t('domains'),
      link: '/domains',
      icon: <IconsDS.Domains className={cn(className['menu-icons'], {
        [className.activeLink]: isDomains,
      })} />,
      active: isDomains,
    }
  ].filter(Boolean)

  const thirdMenuItems = [
    profile?.flags?.affiliatesV2Enabled && {
      title: t('marketplace'),
      link: '/marketplace',
      icon: (
        <Icons.Marketplace
          className={cn(className['menu-icons'], {
            [className.activeLink]: isMarketplace,
          })}
        />
      ),
      active: isMarketplace,
    },
    {
      title: t('partner'),
      link: '/partner',
      icon: (
        <Icons.Partner
          className={cn(className['menu-icons'], {
            [className.activeLink]: isPartner,
          })}
        />
      ),
      active: isPartner,
    },
    {
      title: t('community'),
      link: 'https://comunidade-clickmax-2dfc66.circle.so/c/comunidade/live-de-onboarding-do-desafio-10k-em-30-dias-gravacao-link-da-pasta-com-materiais-do-desafio-d80029ed-d65a-4cce-adb3-292c08d476ed',
      icon: (
        <Icons.Community
          className={cn(className['menu-icons'], {
            [className.activeLink]: false,
          })}
        />
      ),
      active: false,
    },
  ].filter(Boolean)

  const isOutsider = access?.features?.plan_type === 'outsider'
  const linksOutsider = ['/sales', '/partner']

  return (
    <SidebarDS
      className='fixed font-manrope xxl:mr-[1497px] overflow-y-auto overflow-x-hidden h-full duration-500'
      zIndex={48}
      onMouseEnter={() => {
        setSidebarIsOpen(true)
      }}
      onMouseLeave={() => {
        setSidebarIsOpen(false)
      }}
      open={sidebarIsOpen}
    >
      <div className='flex flex-col gap-y-8'>
        <div href='/welcome' className='flex pl-4'>
          <Link href='/welcome' className='flex'>
            <IconsDS.LetterC className='fill-primary-800 min-h-[32px] min-w-[18px]' />
          <motion.div
            className='flex'
            initial={{ width: '0px' }}
            animate={{ width: sidebarIsOpen ? '107px' : '0px' }}
            transition={{ duration: 0.5 }}
          >
            <AnimatePresence>
              {sidebarIsOpen && (
                <div className='flex overflow-x-hidden'>
                  <motion.span
                    key='expanded'
                    initial={{ x: '-100%' }}
                    animate={{ x: 0 }}
                    exit={{ x: '-100%' }}
                    transition={{ duration: 0.5 }}
                  >
                    <IconsDS.ClickmaxCut className='fill-primary-800 min-h-[32px] min-w-[18px]' />
                  </motion.span>
                </div>
              )}
              </AnimatePresence>
            </motion.div>
            <IconsDS.LetterX className='fill-primary-800 min-h-[32px] min-w-[22px]' />
          </Link>
        </div>
        {!isOutsider && (
          firstLoading
            ? (
              <div className='mr-8'>
                <Box.Root loading={firstLoading} className='h-[56px] w-full max-w-[256px] rounded-full ml-2' />
              </div>
              )
            : (<>
              {data
                ? (
                  <ProjectDropdown projects={data} sidebarOpen={sidebarIsOpen} />
                  )
                : (
                  <motion.div
                    className={cn('flex bg-primary-800 h-[56px] w-[56px] max-w-[256px] items-center justify-center rounded-full ml-2')}
                    initial={{ width: '56px' }}
                    animate={{ width: sidebarIsOpen ? '256px' : '56px', marginLeft: '0px' }}
                    transition={{ duration: 0.5, ease: 'linear' }}
                  >
                    <IconsDS.Plus className='min-h-[12px] min-w-[12px] fill-white' />
                    <motion.div
                      className='flex'
                      initial={{ width: '-10px' }}
                      animate={{ width: sidebarIsOpen ? '142px' : '0px' }}
                      transition={{ duration: 0.5, ease: 'linear' }}
                    >
                      {sidebarIsOpen && (
                        <AnimatePresence>
                          <div className='flex overflow-x-hidden'>
                            <motion.span
                              key='expanded'
                              initial={{ x: '-150%' }}
                              animate={{ x: 0 }}
                              exit={{ x: '-100%' }}
                              transition={{ duration: 0.5, ease: 'linear' }}
                            >
                              <p className='pl-3 overflow-ellipsis whitespace-nowrap text-sm font-bold text-white'>
                                {t('createProject')}
                              </p>
                            </motion.span>
                          </div>
                        </AnimatePresence>
                      )}
                    </motion.div>
                  </motion.div>
                  )
              }
            </>)
        )}
        <nav className='flex flex-col gap-y-8'>
          {(projectSelected && !isOutsider) &&
            (
              <>
                {firstMenuItems.map((item, idx) => (
                  <Link key={idx} href={item.link} className='flex pl-4 group'>
                    {item.icon}
                    <div className='ml-4 flex items-center overflow-hidden'>
                      <p
                        data-animated={sidebarIsOpen.toString()}
                        className={cn(className['open-text'], {
                          [className.activeLink]: item.active,
                        })}
                      >
                        {item.title}
                      </p>
                    </div>
                  </Link>
                ))}
                <div className='mr-6 h-px border-t border-gray-300' />
              </>
            )}
          {secondMenuItems
            .filter((item) => {
              if (isOutsider) {
                return linksOutsider?.includes(item.link)
              }
              return true
            })
            .map((item, idx) => (
              <Link key={idx} href={item.link} className='flex pl-4 group'>
                {item.icon}
                <div className='ml-4 flex items-center overflow-hidden'>
                  <p
                    data-animated={sidebarIsOpen.toString()}
                    className={cn(className['open-text'], {
                      [className.activeLink]: item.active,
                    })}
                  >
                    {item.title}
                  </p>
                </div>
              </Link>
            ))}

            <hr className="border-0 border-t border-gray-200 w-[80%]" />

            {thirdMenuItems
              .map((item, idx) => (
              <Link key={idx} href={item.link} className='flex pl-4 group'>
                {item.icon}
                <div className='ml-4 flex items-center overflow-hidden'>
                  <p
                    data-animated={sidebarIsOpen.toString()}
                    className={cn(className['open-text'], {
                      [className.activeLink]: item.active,
                    })}
                  >
                    {item.title}
                  </p>
                </div>
              </Link>
              ))}
        </nav>
      </div>
    </SidebarDS>
  )
}
