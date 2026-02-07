import { Button, Dropdown, Modal } from '@clickmax/ui'
import * as IconPhosphor from '@phosphor-icons/react'
import { Link, useNavigate, useRouter } from '@tanstack/react-router'
import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import AvatarComponent from '@/components/atoms/avatar'
import Icons from '@/components/atoms/icons'
import { Input } from '@/components/atoms/input'
import ExceededBanner from '@/components/molecules/exceeded-banner'
import { AlertCard } from '@/components/organisms/account/alert-card'
import { EmailsForFeatureFlags } from '@/constants/emails-for-feature-flags'
import { useCancelBannerStatus } from '@/hook/use-cancel-banner-status'
import useRouterHook from '@/hook/use-router'
import { temisRepository } from '@/repository/temis-repository'
import type { Project } from '@/services/projects/projects-contract'
import { useChangeDefaultProjectMutation } from '@/services/projects/use-projects-mutations'
import { useLogoutMutation } from '@/services/user/use-user-mutations'
import { useUserQuery } from '@/services/user/use-user-query'
import { cn } from '@/shared/lib/classnames'
import { currentProjectActions } from '@/store/ducks/project'
import { openCreateProjectModal, openPopUpVideoClickmaxModal } from '@/store/modals/open-modals'
import { setDefaultProject } from '@/utils/set-default-project'
import { AlertCanceledPlan } from '../../planCancellation/banner'

interface HeaderNavButtonProps {
  name: string
  href: string
  isActive: boolean
  target?: string
}

type HeaderNavItem = {
  href: string
  id: string
  label: string
  subLabel?: string
  restProps?: { [key: string]: any }
}

function Language() {
  const { i18n } = useTranslation()
  const { t: translations } = useTranslation()
  const t = translations('Dashboard.Header.Drop', { returnObjects: true })

  const lang = i18n.language

  const getFlags = (language: string) => {
    switch (language) {
      case 'pt':
        return <Icons.BrazilFlag />
      case 'en':
        return <Icons.EnglishFlag />
      case 'es':
        return <Icons.SpanishFlag />
      default:
        return <Icons.BrazilFlag />
    }
  }

  return (
    <Dropdown.Root>
      <Dropdown.Trigger>
        <button
          type="button"
          className="backdrop-filter-16 flex h-[40px] w-[40px] items-center justify-center rounded-full border border-1 border-[#FFF] bg-[#f4f7f8]"
        >
          {getFlags(lang)}
        </button>
      </Dropdown.Trigger>
      <Dropdown.Portal>
        <Dropdown.Content
          sideOffset={8}
          align={'center'}
          className="z-30 flex min-w-[133px] flex-col gap-2 rounded-[14px] bg-[#FCFCFD] px-2 py-3 shadow-medium"
        >
          <Dropdown.Item
            className="flex cursor-pointer items-center gap-2 px-3 py-2"
            onClick={() => i18n.changeLanguage('pt')}
          >
            {getFlags('pt')}{' '}
            <p className="font-inter font-medium text-[#484D4B] text-xs leading-4">{t.pt}</p>
          </Dropdown.Item>
          <Dropdown.Item
            className="flex cursor-pointer items-center gap-2 px-3 py-2"
            onClick={() => i18n.changeLanguage('en')}
          >
            {getFlags('en')}
            <p className="font-inter font-medium text-[#484D4B] text-xs leading-4">{t.en}</p>
          </Dropdown.Item>
        </Dropdown.Content>
      </Dropdown.Portal>
    </Dropdown.Root>
  )
}

function MenuMobile({ headerNav }: { headerNav: HeaderNavItem[] }) {
  const [isVisibleMenu, setIsVisibleMenu] = useState(false)
  const { orgSlug } = useRouterHook()

  return (
    <>
      <button
        onClick={() => setIsVisibleMenu(true)}
        type="button"
        className="backdrop-filter-16 flex h-[40px] w-[40px] items-center justify-center rounded-full border border-1 border-[#FFF] bg-[#f4f7f8] lg:hidden"
      >
        <IconPhosphor.List />
      </button>

      <Modal.Root open={isVisibleMenu}>
        <Modal.Portal>
          <Modal.Content className="!translate-x-0 !translate-y-0 menu-mobile top-0 right-0 bottom-0 left-0 z-[2147483646] flex max-h-full min-h-screen min-w-full max-w-full flex-col items-stretch rounded-none p-0">
            <div className="flex items-center justify-between gap-2 border-[#000]/[.04] border-b px-6 py-4">
              <Link className="flex items-center md:hidden" to={`${orgSlug}/creator/overview`}>
                <Icons.ClickMaxV2Sm className="" />
              </Link>

              <button
                type="button"
                className="backdrop-filter-16 flex h-[40px] w-[40px] items-center justify-center rounded-full border border-1 border-[#FFF] bg-[#f4f7f8] md:hidden"
                onClick={() => setIsVisibleMenu(false)}
              >
                <IconPhosphor.X />
              </button>
            </div>

            <div className="flex flex-1 flex-col">
              {headerNav?.map((item) => (
                <Link
                  key={`${item.id}-mobile`}
                  to={item.href}
                  className="flex items-center justify-between gap-2 border-[#000]/[.04] border-b px-6 py-4"
                  {...item?.restProps}
                  onClick={() => setIsVisibleMenu(false)}
                >
                  <div className="flex max-w-[85%] flex-col gap-2">
                    <span className="font-inter font-semibold text-[#131416] text-sm leading-tight transition-colors duration-300">
                      {item.label}
                    </span>
                    <p className="font-inter font-normal text-[#989EA4] text-[10px] leading-none transition-colors duration-300 empty:hidden">
                      {item.subLabel}
                    </p>
                  </div>

                  <Icons.NewCaret className="size-4 text-[#989EA4]" />
                </Link>
              ))}
            </div>
          </Modal.Content>
        </Modal.Portal>
      </Modal.Root>
    </>
  )
}

function Profile() {
  const { t: translations } = useTranslation()
  const t = translations('Dashboard.Header.Drop', { returnObjects: true })
  const navigation = useNavigate()
  const router = useRouter()
  const { projectSlug, orgSlug } = useRouterHook()

  const { data, isSuccess: isSuccessProfile, isRefetching: isRefetchingProfile } = useUserQuery()
  const { useGetProject, useGetProjectFilters } = temisRepository
  const { data: dataProject, isLoading } = useGetProject(projectSlug)
  const { mutate } = useChangeDefaultProjectMutation()

  const { data: dataProjects } = useGetProjectFilters()
  const { mutate: logout, isSuccess } = useLogoutMutation()

  const [isVisibleProfile, setIsVisibleProfile] = useState(false)
  const [showAllProjects, setShowAllProjects] = useState(false)
  const [searchProject, setSearchProject] = useState('')
  const [isSearchOpen, setIsSearchOpen] = useState(false)

  const access = data?.access

  const handleSetDefaultProject = async (project: Project) => {
    setDefaultProject(project.slug, project.id)
    mutate(project.slug)
    currentProjectActions.setProject({ slug: project.slug, id: project.id })
  }

  const handleEditProject = (project: Project) => {
    setIsVisibleProfile(false)
    handleSetDefaultProject(project)
    navigation({ to: `/${orgSlug}/settings/projects/${project.slug}` })
  }

  const handleSearchOpenChange = (open: boolean) => {
    setIsSearchOpen(open)
    if (!open) setSearchProject('')
  }

  const orderedProjects = useMemo(() => {
    return dataProjects?.length
      ? [
          ...dataProjects.filter((project) => project.slug === projectSlug),
          ...dataProjects.filter((project) => project.slug !== projectSlug),
        ]
      : []
  }, [dataProjects, projectSlug])

  const filteredProjects = useMemo(() => {
    return orderedProjects.filter((project) =>
      project.name.toLowerCase().includes(searchProject.toLowerCase()),
    )
  }, [orderedProjects, searchProject])

  useEffect(() => {
    if (isSuccess) {
      window.location.replace('/login')
    }
  }, [isSuccess, navigation])

  const MemoizedAvatars = useMemo(() => {
    return (
      <button
        type="button"
        className="relative flex max-h-fit min-h-10 w-16 items-center justify-center rounded-full bg-[#FCFCFD66] p-1"
      >
        <AvatarComponent
          src={dataProject?.imageIconUrl || ''}
          fallback={dataProject?.name?.[0] || ''}
          delayMs={600}
          fallbackClassName="text-white"
          className="absolute left-1 flex max-h-8 min-h-8 min-w-8 max-w-8 items-center justify-center rounded-full bg-[#1C2024] font-bold text-lg uppercase"
        />
        <AvatarComponent
          src={data?.profile.imageUrl || ''}
          fallback={data?.profile.firstName[0] || ''}
          delayMs={600}
          className="absolute right-1 max-h-8 min-h-8 min-w-8 max-w-8 rounded-full"
        />
      </button>
    )
  }, [isSuccessProfile, isRefetchingProfile, isLoading])

  const MemoizedAvatarDropdown = useMemo(
    () => (
      <AvatarComponent
        src={data?.profile.imageUrl || ''}
        fallback={data?.profile.firstName[0] || ''}
        fallbackClassName="h-16 w-16 text-sm text-[#131416] font-bold"
        delayMs={600}
        className="h-16 min-h-full w-16 min-w-16"
      />
    ),
    [data?.profile.imageUrl, data?.profile.firstName],
  )

  const HeaderProfile = () => (
    <>
      <div className="flex max-h-[80px] gap-[10px]">
        {MemoizedAvatarDropdown}

        <div className="flex flex-col justify-center gap-1">
          <p className="font-bold font-inter text-[#131416] text-sm leading-tight md:text-base">
            {data?.profile.firstName} {data?.profile.lastName}
          </p>
          <p className="font-inter font-normal text-[#697077] text-[10px] md:text-xs">
            {data?.profile.email}
          </p>
        </div>
      </div>
    </>
  )

  const items = [
    {
      id: 'profile',
      isShow: true,
      to: `/${orgSlug}/settings/profile`,
      icon: IconPhosphor.Users,
      label: t.info,
    },
    {
      id: 'plans',
      isShow: access?.features?.plan_type !== 'outsider',
      to: `/${orgSlug}/settings/profile/plans`,
      icon: IconPhosphor.UsersThree,
      label: t.plans,
    },
    {
      id: 'changelog',
      isShow: false,
      to: `/${orgSlug}/changelog`,
      icon: IconPhosphor.Note,
      label: t.updates,
    },
    {
      id: 'admin',
      isShow: data?.profile.admin,
      href: import.meta.env.VITE_ADMIN_BASE_URL,
      icon: IconPhosphor.GearSix,
      label: 'Admin',
    },
    {
      id: 'show-video',
      isShow: true,
      icon: IconPhosphor.Play,
      label: t.play,
      onClick: () => {
        setIsVisibleProfile(false)
        openPopUpVideoClickmaxModal()
      },
    },
  ]

  function MenuItem({ item }: { item: (typeof items)[0] }) {
    let Comp: React.ElementType

    let props = {}

    if (item?.onClick) {
      Comp = 'button'
      props = {
        onClick: item?.onClick,
        type: 'button',
      }
    } else if (item?.href) {
      Comp = 'a'
      props = {
        href: item?.href,
      }
    } else {
      Comp = Link
      props = {
        to: item?.to,
      }
    }

    return (
      <Comp {...props} className="flex items-center gap-3">
        <item.icon />
        <p>{item.label}</p>
      </Comp>
    )
  }

  return (
    <>
      <Dropdown.Root>
        <Dropdown.Trigger className="hidden md:flex">{MemoizedAvatars}</Dropdown.Trigger>
        <Dropdown.Portal>
          <Dropdown.Content
            sideOffset={8}
            align="end"
            className="z-30 w-[395px] gap-0 rounded-[18px] border border-[#F0F0F3] bg-[rgb(234,239,238)] p-0"
          >
            <Dropdown.Label className="rounded-b-[14px] border-[#F0F0F3] border-t-[1px] border-b-[1px] px-6 shadow-header-team-shadow">
              <div className="flex flex-col gap-6 rounded-t-[18px] bg-[#FCFCFD] p-6 pb-4">
                {HeaderProfile()}

                {items
                  ?.filter((item) => item.isShow)
                  ?.map((item) => (
                    <Dropdown.Item
                      key={item.id}
                      className="font-inter font-normal text-[#484D4B] text-sm transition-colors duration-300"
                    >
                      <MenuItem item={item} />
                    </Dropdown.Item>
                  ))}

                <hr />

                <div className="flex items-center gap-2">
                  {!isSearchOpen && (
                    <div className="flex w-full justify-between">
                      <p className="font-inter font-medium text-slate-11 text-sm">{t.project}</p>
                      <button
                        type="button"
                        className="ml-2 flex items-center"
                        onClick={() => handleSearchOpenChange(true)}
                      >
                        <Icons.Search width={16} height={16} className="stroke-slate-12" />
                      </button>
                    </div>
                  )}

                  {isSearchOpen && (
                    <div className="flex w-full items-center gap-2">
                      <Input
                        autoFocus
                        placeholder="Pesquisar projeto"
                        value={searchProject}
                        onChange={(e) => setSearchProject(e.target.value)}
                        className="w-full"
                      />
                      <button
                        type="button"
                        className="flex items-center"
                        onClick={() => handleSearchOpenChange(false)}
                      >
                        <Icons.X width={16} height={16} className="stroke-slate-12" />
                      </button>
                    </div>
                  )}
                </div>

                <div
                  className={`mt-4 flex flex-col gap-4 ${
                    showAllProjects ? 'max-h-[200px] overflow-y-auto' : ''
                  }`}
                >
                  {filteredProjects
                    .slice(0, showAllProjects ? filteredProjects.length : 3)
                    .map((project) => (
                      <div
                        key={project.id}
                        className="flex items-center justify-between gap-2 border-[#F0F0F3] border-b pb-2"
                      >
                        <button
                          type="button"
                          onClick={() => handleSetDefaultProject(project)}
                          className="flex w-full cursor-pointer items-center gap-4"
                        >
                          <AvatarComponent
                            src={project.imageIconUrl || ''}
                            fallback={project.name[0] || ''}
                            fallbackClassName="h-[40px] w-[40px]"
                            delayMs={600}
                            className="h-[40px] min-h-full w-[40px] min-w-[40px] uppercase"
                          />
                          <p className="font-inter font-medium text-slate-11 text-sm capitalize">
                            {project.name}
                          </p>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleEditProject(project)}
                          className="cursor-pointer font-inter font-medium text-slate-11 text-sm"
                        >
                          {t.edit}
                        </button>
                      </div>
                    ))}
                </div>
                {filteredProjects?.length > 3 && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault()
                      setShowAllProjects((prev) => !prev)
                      router.invalidate()
                    }}
                    className="font-inter font-medium text-slate-9 text-sm"
                  >
                    {showAllProjects ? t.less : t.more1 + filteredProjects?.length + t.more2}
                  </button>
                )}

                {access?.features?.plan_type === 'freemium' ? (
                  <div className="w-full max-w-[352px]">
                    <ExceededBanner
                      classNameBtn="min-w-full"
                      type="projects"
                      current={filteredProjects?.length || 0}
                      limit={1}
                    />
                  </div>
                ) : (
                  <Button
                    size="small"
                    variant="outlined"
                    type="button"
                    onClick={() => {
                      void openCreateProjectModal()
                    }}
                    className="flex min-w-full items-center justify-between gap-3 bg-[#1F2123] text-white"
                  >
                    {t.create}
                    <div className='relative before:absolute before:inset-[1px] before:rounded-full before:border-[1.5px] before:border-transparent before:content-[""] before:[-webkit-mask-composite:_xor] before:[-webkit-mask:linear-gradient(#fff_0_0)_padding-box,_linear-gradient(#fff_0_0)] before:[background:_linear-gradient(to_bottom,_rgba(255,_255,_255,_0.12),_transparent)_border-box] before:[mask-composite:_exclude]'>
                      <div className="flex items-center justify-center rounded-full bg-[#D4FF00] p-2">
                        <Icons.Plus className="h-4 w-4 stroke-[#1C2024] transition-colors" />
                      </div>
                    </div>
                  </Button>
                )}
              </div>
            </Dropdown.Label>

            <div className="flex flex-col rounded-b-[18px] border border-slate-3 bg-[#eaf0e5] px-6 py-2 font-inter font-medium text-[#1F2123] text-sm leading-tight shadow-custom">
              <Dropdown.Item
                className="flex cursor-pointer items-center justify-between py-3"
                onClick={() => {
                  logout()
                }}
              >
                <p>{t.exit}</p>
                <IconPhosphor.SignOut className="size-5" />
              </Dropdown.Item>
            </div>
          </Dropdown.Content>
        </Dropdown.Portal>
      </Dropdown.Root>

      <button type="button" className="flex md:hidden" onClick={() => setIsVisibleProfile(true)}>
        {MemoizedAvatars}
      </button>

      <Modal.Root open={isVisibleProfile}>
        <Modal.Portal>
          <Modal.Content className="!translate-x-0 !translate-y-0 menu-mobile top-0 right-0 bottom-0 left-0 z-[2147483646] flex max-h-full min-h-screen min-w-full max-w-full flex-col items-stretch rounded-none p-0">
            <div className="flex items-center justify-between gap-2 border-[#000]/[.04] border-b px-6 py-4">
              <Link className="flex items-center md:hidden" to={`${orgSlug}/creator/overview`}>
                <Icons.ClickMaxV2Sm className="" />
              </Link>

              <button
                type="button"
                className="backdrop-filter-16 flex h-[40px] w-[40px] items-center justify-center rounded-full border border-1 border-[#FFF] bg-[#f4f7f8] md:hidden"
                onClick={() => setIsVisibleProfile(false)}
              >
                <IconPhosphor.X />
              </button>
            </div>

            <div className="flex flex-1 flex-col overflow-y-hidden">
              <div className="flex flex-col gap-3 border-[#000]/[.04] border-b px-6 py-4">
                {HeaderProfile()}
                {items
                  ?.filter((item) => item.isShow)
                  ?.map((item) => (
                    <div
                      key={item.id}
                      className="py-3 pl-2 font-inter font-medium text-[#131416] text-sm transition-colors duration-300"
                    >
                      <MenuItem item={item} />
                    </div>
                  ))}
              </div>

              <div className="flex flex-col gap-4 overflow-y-hidden px-6 py-4">
                <p className="flex items-center gap-2 font-inter font-semibold text-[#131416] text-sm">
                  {!isSearchOpen && t.project}
                  {!isSearchOpen && (
                    <button type="button" className="flex items-center">
                      <Icons.Search width={16} height={16} />
                    </button>
                  )}
                  {isSearchOpen && (
                    <div className="flex w-full items-center gap-2">
                      <Input
                        autoFocus
                        placeholder="Pesquisar projeto"
                        onChange={(e) => setSearchProject(e.target.value)}
                        className="w-full"
                      />
                      <button
                        type="button"
                        className="flex items-center"
                        onClick={() => handleSearchOpenChange(false)}
                      >
                        <Icons.X width={16} height={16} />
                      </button>
                    </div>
                  )}
                </p>

                <div
                  className={cn('flex max-h-max flex-col', {
                    'overflow-y-auto': showAllProjects,
                  })}
                >
                  {filteredProjects
                    .slice(0, showAllProjects ? filteredProjects.length : 3)
                    .map((project) => (
                      <div
                        key={project.id}
                        className="flex items-center justify-between gap-2 border-[#F0F0F3] border-b py-3"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            handleSetDefaultProject(project)
                            setIsVisibleProfile(false)
                          }}
                          className="flex w-full cursor-pointer items-center gap-3"
                        >
                          <AvatarComponent
                            src={`${project.imageIconUrl}?v=${Date.now()}`}
                            fallback={project.name[0] || ''}
                            fallbackClassName="h-[40px] w-[40px]"
                            delayMs={600}
                            className="h-[40px] min-h-full w-[40px] min-w-[40px] uppercase"
                          />
                          <p className="font-inter font-medium text-slate-11 text-sm capitalize">
                            {project.name}
                          </p>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleEditProject(project)}
                          className="cursor-pointer font-inter font-medium text-slate-11 text-sm"
                        >
                          {t.edit}
                        </button>
                      </div>
                    ))}
                </div>

                {filteredProjects?.length > 3 && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault()
                      setShowAllProjects((prev) => !prev)
                      router.invalidate()
                    }}
                    className="text-left font-inter font-medium text-slate-9 text-sm"
                  >
                    {showAllProjects ? t.less : t.more1 + filteredProjects?.length + t.more2}
                  </button>
                )}

                {access?.features?.plan_type === 'freemium' ? (
                  <div className="w-full max-w-[352px]">
                    <ExceededBanner
                      classNameBtn="min-w-full"
                      type="projects"
                      current={orderedProjects?.length || 0}
                      limit={1}
                    />
                  </div>
                ) : (
                  <Button
                    size="small"
                    variant="outlined"
                    onClick={() => {
                      void openCreateProjectModal()
                    }}
                    className="flex min-w-full items-center justify-between gap-3 bg-[#1F2123] text-white"
                  >
                    {t.create}
                    <div className='relative before:absolute before:inset-[1px] before:rounded-full before:border-[1.5px] before:border-transparent before:content-[""] before:[-webkit-mask-composite:_xor] before:[-webkit-mask:linear-gradient(#fff_0_0)_padding-box,_linear-gradient(#fff_0_0)] before:[background:_linear-gradient(to_bottom,_rgba(255,_255,_255,_0.12),_transparent)_border-box] before:[mask-composite:_exclude]'>
                      <div className="flex items-center justify-center rounded-full bg-[#D4FF00] p-2">
                        <Icons.Plus className="h-4 w-4 stroke-[#1C2024] transition-colors" />
                      </div>
                    </div>
                  </Button>
                )}
              </div>
            </div>

            <div className="flex border-[#000]/[.04] border-t p-6">
              <button
                type="button"
                className="flex w-full cursor-pointer items-center justify-between py-3"
                onClick={() => {
                  logout()
                }}
              >
                <span className="font-inter font-medium text-[#131416] text-sm leading-tight">
                  {t.exit}
                </span>
                <IconPhosphor.SignOut className="size-6" />
              </button>
            </div>
          </Modal.Content>
        </Modal.Portal>
      </Modal.Root>
    </>
  )
}

function HeaderNavButton({ href, name, isActive, ...props }: HeaderNavButtonProps) {
  return (
    <li className="flex">
      <Link
        to={href}
        {...props}
        className={cn('rounded-[121px] px-4 py-2 font-inter font-semibold text-[#8B8D98] text-xs', {
          'gradient-header-button-selected py-[7px] text-[#F9F9FB]': isActive,
          'hover:bg-[#FCFCFD] hover:text-[#1C2024]': !isActive,
        })}
      >
        {name}
      </Link>
    </li>
  )
}

export function Header() {
  const { t: translations } = useTranslation()
  const t = translations('Header', { returnObjects: true })
  const { data } = useUserQuery()
  const {
    isCreator,
    isCommunity,
    isProducts,
    isSales,
    isLeads,
    isIntegrations,
    isSettings,
    orgSlug,
  } = useRouterHook()
  const { isOpenBanner } = useCancelBannerStatus(
    data?.access?.expireAt,
    data?.access?.expired,
    data?.access?.isPlanExpired,
  )

  const defaultEmailValidation = EmailsForFeatureFlags.test(data?.profile.email ?? '')

  const headerNav = [
    {
      id: 'creator',
      href: `${orgSlug}/creator/overview`,
      isActive: isCreator,
      label: t.funnelBuilder.label,
      subLabel: t.funnelBuilder.subLabel,
    },
    {
      id: 'products',
      href: `${orgSlug}/products/my-products`,
      isActive: isProducts,
      label: t.products.label,
      subLabel: t.products.subLabel,
    },
    {
      id: 'sales',
      href: `${orgSlug}/sales/my-sales`,
      isActive: isSales,
      label: t.sales.label,
      subLabel: t.sales.subLabel,
    },
    {
      id: 'contacts',
      href: `${orgSlug}/leads`,
      isActive: isLeads,
      label: t.contacts.label,
      subLabel: t.contacts.subLabel,
    },
    {
      id: 'integrations',
      href: `${orgSlug}/integrations`,
      isActive: isIntegrations,
      label: t.integrations.label,
      subLabel: t.integrations.subLabel,
    },
    {
      id: 'community',
      href: 'https://login.circle.so/sign_in?request_host=comunidade-clickmax-2dfc66.circle.so',
      isActive: isCommunity,
      label: t.community.label,
      restProps: {
        target: '_blank',
      },
    },
    {
      id: 'settings',
      href: `${orgSlug}/settings/profile`,
      isActive: isSettings,
      label: t.settings.label,
      subLabel: t.settings.subLabel,
    },
  ]

  return (
    <>
      <header className="flex w-full justify-between px-6 py-5 sm:px-0">
        <div className="flex items-center gap-6">
          <Link className="flex items-center md:hidden" to={`${orgSlug}/creator/overview`}>
            <Icons.ClickMaxV2Sm className="" />
          </Link>

          <nav className="gradient-border-left hidden rounded-[122px] px-[4px] py-[3px] backdrop-blur-lg lg:flex">
            <ul className="flex gap-1">
              {headerNav
                ?.filter((item) => !['settings'].includes(item.id))
                ?.map((item) => (
                  <HeaderNavButton
                    key={`${item.id}-header`}
                    href={item.href}
                    isActive={item.isActive}
                    name={item.label}
                    {...item?.restProps}
                  />
                ))}
            </ul>
          </nav>
        </div>

        <div className="flex gap-1.5 md:gap-4">
          <Link
            to={`${orgSlug}/settings/profile`}
            type="button"
            className={cn(
              'backdrop-filter-16 hidden h-[40px] w-[40px] items-center justify-center rounded-full border border-1 border-[#FFF] bg-[#f4f7f8] text-[#80838D] hover:bg-white hover:text-[#1C2024] md:flex',
              {
                'gradient-header-button-selected !text-[#F9F9FB] py-[7px]': isSettings,
              },
            )}
          >
            <IconPhosphor.GearSix width={20} height={20} />
          </Link>
          {Language()}
          {Profile()}
          {MenuMobile({ headerNav })}
        </div>
      </header>

      {isOpenBanner &&
        defaultEmailValidation &&
        data?.onGoingPlansSubscriptionChanges?.type !== 'Cancel' && <AlertCard />}
      {data?.onGoingPlansSubscriptionChanges?.type === 'Cancel' && <AlertCanceledPlan />}
    </>
  )
}
