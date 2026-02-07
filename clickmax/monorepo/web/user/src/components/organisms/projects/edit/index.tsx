import { Button } from '@clickmax/ui'
import * as IconPhosphor from '@phosphor-icons/react'
import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useSnapshot } from 'valtio'
import Icons from '@/components/atoms/icons'
import Skeleton from '@/components/atoms/skeleton'
import Switch from '@/components/atoms/switch'
import Card from '@/components/organisms/projects/list/card'
import useRouterHook from '@/hook/use-router'
import { flowsRepository } from '@/repository/flows-repository'
import type { ListPageRequest } from '@/services/pages/pages-contract'
import { usePageListQuery } from '@/services/pages/use-pages-query'
import { useProductsQuery } from '@/services/products/use-products-query'
import type { Project } from '@/services/projects/projects-contract'
import { useProjectFunnelsQuery } from '@/services/projects/use-projects-query'
import { pageFiltersStore } from '@/store/ducks/page-filters'
import { openAddEntityModal, openDeleteProjectModal } from '@/store/modals/open-modals'
import buildPayload from '@/utils/buildPayload'

interface EditProps {
  project: Project
}

function Edit({ project }: EditProps) {
  const { orgSlug } = useRouterHook()

  const { t: translations } = useTranslation()
  const t = translations('Project', { returnObjects: true })

  const keys = ['column', 'order', 'funnelId', 'type']

  const { data: flows, isPending: isPendingFlows } = flowsRepository.useListFlows({
    projectId: project.id,
  })

  const { data: funnels, isPending: isPendingFunnels } = useProjectFunnelsQuery(project.slug)
  const { filters: pageFilters } = useSnapshot(pageFiltersStore)
  const { data: pages, isPending: isPendingPages } = usePageListQuery({
    ...buildPayload(keys, pageFilters, {
      page: pageFilters.page,
      perPage: pageFilters.perPage,
    }),
    projectSlug: project.slug,
  } as unknown as ListPageRequest)
  const { data: products, isPending: isPendingProducts } = useProductsQuery(
    { projectId: project.id },
    {
      enabled: !!project.id,
    },
  )

  const data = [
    { name: 'Jan', value: 40 },
    { name: 'Fev', value: 8 },
    { name: 'Mar', value: 64 },
    { name: 'Abr', value: 73 },
    { name: 'Mai', value: 54 },
    { name: 'Jun', value: 90 },
  ]

  const allZeros = data.every((d) => d.value === 0)
  const displayData = allZeros ? data.map((d) => ({ ...d, value: 0.5 })) : data

  const handleDeleteProject = () => {
    void openDeleteProjectModal(project?.name, project.slug)
  }

  const cards = [
    {
      title: t.Card.funnel.title,
      icon: <Icons.Refine />,
      button: t.Card.funnel.button,
      onClick: () =>
        openAddEntityModal({
          entityName: t.Card.funnel.entityName,
          showIncludeProducts: true,
          descriptionProduct: t.Entity.includeProductsDescription,
          items: [
            {
              id: '1',
              value: 'Funil 1',
            },
            {
              id: '2',
              value: 'Funil 2',
            },
          ],
          onSubmit: () => {},
        }),
      notFoundMessage: t.Card.funnel.notFoundMessage,
      content: funnels?.data?.map((funnel) => ({
        name: funnel.name,
        slug: funnel.path,
        href: `/${orgSlug}/creator/funnels/${funnel.projectSlug}/${funnel.path}/editor`,
      })),
      type: 'funnels',
      isPending: isPendingFunnels,
    },
    {
      title: t.Card.page.title,
      icon: <Icons.Browsers stroke="#1F2123" />,
      button: t.Card.page.button,
      onClick: () =>
        openAddEntityModal({
          entityName: t.Card.page.entityName,
          items: [
            {
              id: '1',
              value: 'Página 1',
            },
          ],
          onSubmit: () => {},
        }),
      notFoundMessage: t.Card.page.notFoundMessage,
      content: pages?.data?.map((page) => ({
        name: page.name,
        slug: page.slug,
        href: `/${orgSlug}/creator/pages/${page.projectSlug}/${page.slug}/editor`,
      })),
      type: 'pages',
      isPending: isPendingPages,
    },
    {
      title: t.Card.message.title,
      icon: <Icons.MessageTree />,
      button: t.Card.message.button,
      onClick: () =>
        openAddEntityModal({
          entityName: t.Card.message.entityName,
          items: [
            {
              id: '1',
              value: 'Fluxo de Mensagem 1',
            },
          ],
          onSubmit: () => {},
        }),
      notFoundMessage: t.Card.message.notFoundMessage,
      content: flows?.data?.map((flow) => ({
        name: flow.name,
        slug: project.slug,
        href: `/${orgSlug}/creator/automations/${project.slug}/${flow.id}/editor`,
      })),
      type: 'messages',
      isPending: isPendingFlows,
    },
    {
      title: t.Card.product.title,
      icon: <Icons.Package />,
      button: t.Card.product.button,
      onClick: () =>
        openAddEntityModal({
          entityName: t.Card.product.entityName,
          items: [
            {
              id: '1',
              value: 'Produto 1',
            },
          ],
          onSubmit: () => {},
        }),
      notFoundMessage: t.Card.product.notFoundMessage,
      content: products?.map((product) => ({
        name: product.name,
        slug: product.id,
        href: `${orgSlug}/products/product/${product.id}`,
      })),
      type: 'products',
      isPending: isPendingProducts,
    },
  ]

  return (
    <>
      <div className="flex w-full gap-4">
        <div className="flex w-full flex-col gap-4">
          {cards.map((card) =>
            card.isPending ? (
              <Skeleton.Table className="h-[263px] w-full rounded-2xl" key={card.type} />
            ) : (
              <div className="rounded-2xl bg-white shadow-table-row" key={card.title}>
                <div className="flex items-center justify-between border-[#0000000A] border-b px-6 py-4">
                  <div className="flex items-center gap-2">
                    {card.icon}
                    <p className="font-semibold text-[#1C2024] text-[18px]">{card.title}</p>
                  </div>
                  <Button
                    className="flex h-[52px] items-center gap-2 bg-[#FCFCFDCC] shadow-table-row"
                    onClick={card.onClick}
                  >
                    {card.button}
                    <div className="flex size-7 items-center justify-center rounded-full bg-[#1C2024] text-[#D4FF00]">
                      <IconPhosphor.Plus />
                    </div>
                  </Button>
                </div>
                {card.content && card.content.length > 0 ? (
                  <div className="rounded-b-2xl bg-white p-4">
                    <div className="flex flex-col rounded-2xl bg-[#FAFAFA]">
                      {card.content.map((content) => (
                        <div
                          key={card.type}
                          className="flex items-center justify-between border-[#0000000A] border-b px-6 py-4 last:border-b-0"
                        >
                          <Link to={content.href} className="flex items-center gap-2">
                            <p className="max-w-[600px] truncate font-bold text-[#00AEFF] text-[15px]">
                              {content.name}
                            </p>
                            <Icons.Share3 stroke="#313335" width={16} height={16} />
                          </Link>
                          <IconPhosphor.X />
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="rounded-b-2xl bg-white p-4">
                    <div className="flex min-h-[146px] items-center justify-center rounded-2xl bg-[#FAFAFA]">
                      <p className="font-medium text-[#989EA4] text-sm">{card.notFoundMessage}</p>
                    </div>
                  </div>
                )}
              </div>
            ),
          )}
        </div>
        <div className="relative z-0 flex flex-col gap-8 self-start rounded-2xl bg-[#EFF1F2CC] p-6">
          <div className="absolute inset-0 z-[-1] overflow-hidden rounded-2xl">
            <div className="absolute right-0 bottom-0 left-0 h-full bg-gradient-to-b from-transparent to-[#EFF1F2]" />
            <div className="absolute right-0 bottom-0 left-0 h-full after:absolute after:inset-0 after:scale-x-[1.5] after:bg-[radial-gradient(circle_at_bottom,_rgba(212,255,0,0.12)_0%,_transparent_70%)]" />
          </div>

          <Card
            title={t.Card.share.title}
            icon={<Icons.Share3 stroke="#313335" width={20} height={20} />}
          >
            <div className="relative z-0 overflow-hidden rounded-xl bg-[#EFF1F24D] p-8">
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <p className="font-bold text-[#000000] text-[15px]">{t.Card.share.status}</p>
                  <Switch enabled={true} hasIcon />
                </div>
                <div>
                  <p className="text-[#565C61] text-sm">{t.Card.share.description}</p>
                </div>
              </div>
              <div className="mt-4 flex justify-center">
                <button
                  type="button"
                  className="flex min-w-[251px] items-center justify-center gap-[10px] rounded-lg border p-2 shadow-default-input"
                >
                  <Icons.Copy stroke="#1F2123" width={18} height={18} />
                  <p className="font-bold text-[#1F2123] text-[15px]">{t.Card.share.copyLink}</p>
                </button>
              </div>
              <div className="absolute bottom-0 left-0 z-[1] h-[30px] w-full bg-gradient-to-b from-[#FAFAFA] to-[#FFFFFF] after:absolute after:inset-0 after:z-[0] after:scale-x-[1.5] after:bg-[radial-gradient(circle_at_center,_rgba(212,255,0,0.09)_0%,_transparent_60%)]" />
            </div>
          </Card>
          <Card
            title={t.Card.analytics.title}
            icon={<Icons.ChartBar stroke="#313335" width={20} height={20} />}
          >
            <div className="relative z-0 h-[160px] overflow-hidden rounded-xl bg-[#EFF1F24D]">
              <div className="flex h-full flex-col gap-4 p-8">
                <div className="mb-2 flex items-center justify-between">
                  <p className="font-bold text-[#000000] text-[15px]">
                    {t.Card.analytics.totalImports}
                  </p>
                  <div className="flex items-center rounded-lg bg-[#1F2123] px-2 py-0.5">
                    <p className="font-medium text-[#EDEEEF] text-[15px]">9</p>
                  </div>
                </div>

                <ResponsiveContainer width="100%" height="85%">
                  <AreaChart data={displayData} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                        <stop
                          offset="5%"
                          stopColor={allZeros ? '#B5ED7A' : '#84DDDB'}
                          stopOpacity={0.8}
                        />
                        <stop offset="95%" stopColor="#B5ED7A00" stopOpacity={0} />
                      </linearGradient>

                      <linearGradient id="lineGradient" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="#84DDDB" />
                        <stop offset="50%" stopColor="#89E1AF" />
                        <stop offset="100%" stopColor="#B5ED7A" />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="name" hide />
                    <YAxis hide domain={[0, 1]} />
                    <Tooltip
                      itemStyle={{ color: '#565C61' }}
                      formatter={(value) => [`${value}`, 'Importações']}
                    />
                    <Area
                      type="monotone"
                      dataKey="value"
                      stroke={allZeros ? '#B5ED7A' : 'url(#lineGradient)'}
                      strokeWidth={1.5}
                      fillOpacity={1}
                      fill="url(#colorValue)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <div className="absolute bottom-0 left-0 z-[-1] h-[40px] w-full bg-gradient-to-b from-[rgba(181,237,122,0)] to-[#FFFFFF] after:absolute after:inset-0 after:z-[0] after:scale-x-[1.5] after:bg-[radial-gradient(circle_at_center,_rgba(212,255,0,0.09)_0%,_transparent_60%)]" />
            </div>
          </Card>
        </div>
      </div>
      <Button
        className="flex min-w-[181px] items-center gap-3 rounded-xl border border-[#FF0052] bg-white text-[#FF0052] shadow-none hover:bg-white"
        onClick={handleDeleteProject}
      >
        <Icons.Folder2 fill="#FF0052" width={24} height={24} />
        <p className="font-semibold">{t.Body.delete}</p>
      </Button>
    </>
  )
}

export default Edit
