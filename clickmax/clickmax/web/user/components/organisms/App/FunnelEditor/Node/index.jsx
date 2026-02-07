import React from 'react'
import { Dropdown, Icons } from '@/components/atoms'
import { Modals, Position } from '@/constants'
import { manrope } from '@/styles/fonts'
import { cn } from '@/utils/classnames'
import Image from 'next/image'
import { Handle } from 'reactflow'
import Link from 'next/link'
import { useParams, usePathname } from 'next/navigation'
import { globalActions, globalStore } from '@/store'
import { funnelEditorActions } from '@/store/ducks/funnelEditor'
import { modalActions } from '@/store/ducks/modal'
import { cloneDeep } from 'lodash'
import { useSnapshot } from 'valtio'
import { useTranslations } from 'next-intl'
import { Transition } from '@headlessui/react'
import { formatterNumber } from '@/utils/formatterNumber'

export default function Node ({ id, data = {}, yPos }) {
  const t = useTranslations('FunnelEditor.Node')

  const pathname = usePathname()

  const isPreview = pathname.includes('preview')

  const { projectSlug, funnelPath } = useParams()

  const {
    funnelEditor: { nodes, edges, showAnalytics },
    analytics: {
      funnelEditor: { data: analytics },
    },
    funnel: { show: { data: funnel } }
  } = useSnapshot(globalStore)

  const targets = data.targets || []
  const sources = data.sources || []

  const isDownsell = yPos > 0
  const showUpsell = isDownsell ? !!data.nextNode : true

  const targetHandles = targets.map((target, idx) => (
    <Handle
      key={`handle-target-${idx}`}
      type='target'
      isConnectable={false}
      position={target}
      style={{
        visibility: 'hidden',
        left: target === Position.Bottom && `${200 / 3}px`,
      }}
      id={target}
    />
  ))

  const sourceHandles =
    sources.length > 0
      ? sources.map(({ position, edgeId, hidden }, idx) => {
        if (!position) {
          return <React.Fragment key={`handle-source-${idx}`} />
        }

        const right = position === Position.Right && -16
        const left = position === Position.Bottom && `${235 - 235 / 3}px`

        const isAdd = !edgeId
        const isUpsell = position === Position.Right

        if (isAdd) {
          if ((isUpsell && !showUpsell) || isPreview) {
            return <React.Fragment key={`handle-source-${idx}`} />
          }

          return (
              <button
                key={`handle-source-${idx}`}
                data-add-node={position}
                data-prev-node={id}
                data-cy={
                  isUpsell
                    ? `add-upsell-${data.page.id}`
                    : `add-downsell-${data.page.id}`
                }
                className={cn(
                  'opacity-0 ',
                  'flex transition-opacity items-center justify-center z-10 bg-main-200 absolute rounded-full h-9 w-9',
                  !showAnalytics && 'group-hover/node:opacity-100',
                  isUpsell
                    ? 'left-[calc(100%-18px)] top-1/2 -translate-y-1/2'
                    : 'left-[calc(50%-16px)] -bottom-[17px]'
                )}
              >
                <Icons.Plus className='stroke-main-500 w-4 h-4 pointer-events-none' />
              </button>
          )
        }

        return (
            <Handle
              key={`handle-source-${idx}`}
              type='source'
              isConnectable={false}
              position={position}
              id={position}
              style={{ height: '12px', width: '12px', right, left, background: 'white', border: '2px solid #A5C4FF', visibility: hidden ? 'hidden' : 'visible' }}
              data-flow-id={`source-${edgeId}`}
            />
        )
      })
      : []

  function onNodeEdit (dataNodeId) {
    const clonedNodes = cloneDeep(nodes)
    const clonedEdges = cloneDeep(edges)

    if (!dataNodeId) return

    funnelEditorActions.setNodeToEdit({ nodeId: dataNodeId })

    funnelEditorActions.setFlow({ nodes: clonedNodes, edges: clonedEdges })

    modalActions.open({ id: Modals.CHANGE_PAGE })
  }

  const node = analytics?.nodes?.find(node => node.id === id)

  const copyLinkUrl = (url) => {
    navigator.clipboard.writeText(url)

    globalActions.toast.open({
      title: t('Toast.title'),
      description: t('Toast.description'),
      type: 'success',
    })
  }

  return (
    <div
      data-cy='node-funnel'
      className={cn(
        'group/node bg-white min-w-[240px] max-w-[240px] rounded-2xl border border-solid border-transparent shadow-flow-node transition-colors hover:border-primary-max',
        manrope.className
      )}
    >
      {targetHandles}
      {sourceHandles}

      <div className='group/edit relative'>
        <Image
          className='rounded-t-2xl rounded-b-lg border border-details-hover2 w-full h-[130px] object-cover'
          src={data.page.image || '/images/default-thumbnail.png'}
          width={224}
          height={130}
          alt='image'
        />
        {!isPreview && (
          <div className='rounded-t-2xl rounded-b-lg p-4 transition-opacity opacity-0 group-hover/edit:opacity-100 absolute inset-0 w-full h-full bg-[#2c2c2ccc] flex items-center justify-center flex-col gap-4 text-center'>
            {data.page.editorVersion === 'broken'
              ? (
              <button
                className='btn text-white border border-white font-bold w-full'
                onClick={() =>
                  globalActions.modal.open({
                    id: Modals.RECREATE_PAGE,
                    info: { pageSlug: data.page.slug },
                  })
                }
              >
                {t('recreate')}
              </button>
                )
              : (
              <Link
                href={`/projects/${projectSlug}/pages/${data.page.slug}/editor`}
                target='_blank'
                className='btn text-white border border-white font-bold w-full text-center'
              >
                {t('edit')}
              </Link>
                )}
            <Link
              href={`/projects/${projectSlug}/pages/${data.page.slug}/preview`}
              className='btn text-heading bg-white w-full text-center'
            >
              {t('preview')}
            </Link>
          </div>
        )}
      </div>

      <div className='p-4'>
        <p className={'text-[#363940] font-semibold text-base truncate'}>
          {data.page.name}
        </p>

        <div className='flex justify-between mt-2'>
          <p className='text-xs font-medium  text-main-500 truncate'>
            /{data.page.slug}
          </p>

          {!isPreview && (
            <Dropdown
              data-cy={`node-options-${data.page.id}`}
              boxClass='!-right-[195px]'
              options={[
                {
                  icon: (
                    <Icons.Copy
                      className='stroke-text-darker'
                      data-cy={`node-copy-${data.page.id}`}
                    />
                  ),
                  name: t('copyLink'),
                  onClick: () => copyLinkUrl(`https://${funnel.domainName}/${funnelPath}/${data.page.slug}`),
                },
                {
                  icon: (
                    <Icons.Scripts
                      className='stroke-text-darker'
                      data-cy={`node-script-${data.page.id}`}
                    />
                  ),
                  name: t('scripts'),
                  payload: {
                    id: Modals.SCRIPT_CONSTRUCTOR_FUNNEL,
                    info: {
                      id: data.page.slug,
                      projectSlug,
                    },
                  },
                },
                {
                  icon: (
                    <Icons.Loupe
                      className='stroke-text-darker'
                      data-cy={`node-seo-${data.page.id}`}
                    />
                  ),
                  name: t('seo'),
                  payload: {
                    id: Modals.SEO_CONSTRUCTOR_FUNNEL,
                    info: {
                      id: data.page.slug,
                      projectSlug,
                    },
                  },
                },
                {
                  icon: (
                    <Icons.Edit
                      className='stroke-text-darker'
                      data-cy={`replace-page-${data.page.id}`}
                    />
                  ),
                  name: t('replace'),
                  onClick: () => onNodeEdit(id),
                },
              ]}
            />
          )}
        </div>
        <Transition
          show={showAnalytics}
          className='transition-all duration-500 overflow-hidden w-full'
          enterFrom='transform  opacity-0 max-h-0'
          enterTo='transform  opacity-100 max-h-96'
          leaveFrom='transform  opacity-100 max-h-96'
          leaveTo='transform  opacity-0 max-h-0'
        >
          <div className='flex mt-2'>
            <div className='flex flex-col w-1/2'>
              <p className={'text-subtitle text-xs truncate'}>
                {t('uniqueVisitors')}
              </p>
              <p className={'text-heading text-base font-semibold truncate'}>
                {formatterNumber(node?.uniqueViews)}
              </p>
            </div>

            {node?.sales >= 0 && (
              <div className='flex items-start w-1/2'>
                <div className='w-[1px] bg-details-line mr-4'></div>
                <div className='flex flex-col'>
                  <p className={'text-subtitle text-xs truncate'}>{t('sales')}</p>
                  <p
                    className={'text-heading text-base font-semibold truncate'}
                  >
                    {formatterNumber(node.sales)}
                  </p>
                </div>
              </div>
            )}

            {node?.leads >= 0 && (
              <div className='flex items-start w-1/2'>
                <div className='w-[1px] bg-details-line mr-4'></div>
                <div className='flex flex-col'>
                  <p className={'text-subtitle text-xs truncate'}>{t('leads')}</p>
                  <p
                    className={'text-heading text-base font-semibold truncate'}
                  >
                    {formatterNumber(node.leads)}
                  </p>
                </div>
              </div>
            )}
          </div>
        </Transition>
      </div>
    </div>
  )
}
