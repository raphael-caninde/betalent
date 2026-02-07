import { useTranslation } from 'react-i18next'
import { getEditorTopbarHeight, useGetHeightOffset } from '@/entities/editor/lib/editor-helpers'
import { usePageContext } from '@/entities/page/model/context'

import { cn } from '@/shared/lib/classnames'
import { getCurrentQueryParams } from '@/shared/lib/location-helpers'
import { thumbnailCloudflareLoader } from '@/shared/lib/thumbnail-clouflare'

export function EditorPages() {
  const queryParams = getCurrentQueryParams()
  const pageSlug = queryParams.get('pageSlug')!

  const { t } = useTranslation()
  const translations = t('pages', { returnObjects: true })

  const { snapshot } = usePageContext()
  const baseHeight = getEditorTopbarHeight()

  const { getRef, height } = useGetHeightOffset(baseHeight)

  const handleChangePage = (namePage: string) => {
    window.top?.postMessage({ event: 'cm-editor/change-page', pageSlug: namePage }, '*')
  }

  if (snapshot.list.isLoading) {
    return <div className="py-8" />
  }

  return (
    <div>
      <div className="px-5 pt-5 pb-4" ref={getRef}>
        <p className="font-extrabold text-black-base text-xs uppercase leading-[22px]">
          {snapshot.list.data?.isFunnel
            ? `${translations.funnelPages} ${snapshot.list.data?.name || ''}`
            : translations.nonFunnelPages}
        </p>
      </div>

      <ul
        className="hide-scrollbar flex flex-col gap-4 overflow-auto px-3 pt-2 pb-5"
        style={{ maxHeight: `calc(100vh - ${height}px)` }}
      >
        {snapshot.list.data?.pages.map(({ name, type, thumbnail, id, slug }) => (
          <li key={id}>
            <button
              className={cn(
                'flex w-full cursor-pointer gap-4 rounded-2xl py-2 pr-4 pl-2 hover:bg-gray-100',
                {
                  'bg-gray-100 outline outline-2 outline-primary-600': slug === pageSlug,
                },
              )}
              onClick={() => handleChangePage(slug)}
            >
              {thumbnail ? (
                <img
                  className="h-[58px] w-full max-w-[100px] rounded-xl border border-gray-100 object-cover"
                  src={
                    thumbnailCloudflareLoader({
                      src: thumbnail,
                      width: 100,
                      quality: 50,
                    }) || ''
                  }
                />
              ) : (
                <div className="h-[58px] w-full max-w-[100px] rounded-xl border border-gray-100 object-cover" />
              )}

              <div className="flex flex-col justify-center gap-2">
                <h4 className="text-start font-manrope font-semibold text-primary-600 text-xs uppercase leading-[14px] tracking-[0.48px]">
                  {type}
                </h4>
                <p className="max-w-[160px] overflow-hidden truncate font-manrope font-medium text-[14px] text-gray-800 leading-5">
                  {name}
                </p>
              </div>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
