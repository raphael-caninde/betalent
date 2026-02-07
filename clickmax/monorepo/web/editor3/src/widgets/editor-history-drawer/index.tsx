import NiceModal, { useModal } from '@ebay/nice-modal-react'
import * as Avatar from '@radix-ui/react-avatar'
import { format, formatDistanceToNow, isThisYear, isToday, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { useEffect, useState } from 'react'
import { tv } from 'tailwind-variants'
import { usePageContext } from '@/entities/page/model/context'
import { useUserContext } from '@/entities/user/model/context'
import type { VersionContentItem } from '@/shared/api/editor-repository'
import { capitalizeFirstLetter } from '@/shared/lib/captalize-first'
import { cn } from '@/shared/lib/classnames'
import { toast } from '@/shared/lib/toast'
import { useVersionChangeMutation } from '@/shared/model/version/use-version-mutations'
import { useVersionListQuery } from '@/shared/model/version/use-version-queries'
import { Button } from '@/shared/ui/button'
import { ArrowDown, ClockTime, Desktop, Mobile } from '@/shared/ui/icons'
import { Sheet, SheetContent } from '@/shared/ui/sheet'
import type { TabSwitchProps } from '@/shared/ui/tab-switch'
import { TabSwitch } from '@/shared/ui/tab-switch'

const tabStyles = tv({
  base: 'h-[19.2px] w-[19.2px] transition-colors duration-300',
  variants: {
    selected: {
      true: 'stroke-white',
      false: 'stroke-gray-700',
    },
  },
})

const HistoryItem = ({
  itemVersion,
  isFirst,
  isLast,
  selected,
  onClick,
}: {
  itemVersion: VersionContentItem
  selected?: boolean
  isFirst?: boolean
  isLast?: boolean
  onClick: () => void
}) => {
  const formatDate = (date: Date): string => {
    const now = new Date()
    const diffInMinutes = (now.getTime() - date.getTime()) / (1000 * 60)

    if (diffInMinutes < 60) {
      return formatDistanceToNow(date, {
        addSuffix: true,
        locale: ptBR,
      })
    }
    if (isToday(date)) {
      return format(date, 'HH:mm', { locale: ptBR })
    }
    if (isThisYear(date)) {
      return format(date, 'dd MMM, HH:mm', { locale: ptBR })
    }
    return format(date, 'dd MMM, yyyy, HH:mm', { locale: ptBR })
  }

  const createdAt = parseISO(itemVersion.createdAt)
  const timeAgo = formatDate(createdAt)

  const { snapshot: userSnapshot } = useUserContext()
  const name = userSnapshot.profile.data?.profile.firstName || ''
  const lastName = userSnapshot.profile.data?.profile.lastName || ''

  return (
    <button
      type="button"
      className={cn('flex h-[73px] w-full gap-4 bg-white px-2', {
        'bg-gray-100': selected,
      })}
      onClick={onClick}
    >
      <div className="inline-flex h-[73px] w-6 flex-col items-center justify-start">
        <div
          className={cn('h-[32.5px] w-[1px] bg-gray-400', {
            'bg-white': isFirst,
            'bg-gray-100': isFirst && selected,
          })}
        />
        <div
          className={cn('h-2 w-2 rounded-full bg-gray-400', {
            'bg-[#494b4f]': selected,
          })}
        />
        <div
          className={cn('h-[32.5px] w-[1px] bg-gray-400', {
            'bg-white': isLast,
            'bg-gray-100': isLast && selected,
          })}
        />
      </div>
      <div className="flex w-full flex-col justify-center gap-3">
        <p className="text-start font-manrope font-semibold text-gray-900 text-xs leading-[14px]">
          {capitalizeFirstLetter(timeAgo)}
        </p>
        <div className="inline-flex items-center gap-1">
          <Avatar.Root className="AvatarRoot">
            <Avatar.Image
              className="h-[16px] min-w-[16px] max-w-[16px] rounded-lg object-cover"
              src={userSnapshot.profile.data?.profile.imageUrl}
              alt={name}
            />
            <Avatar.Fallback
              className="flex h-[16px] w-[16px] items-center justify-center rounded-lg bg-[#dbdfe8] object-cover font-bold font-manrope text-[10px] text-primary-800"
              delayMs={600}
            >
              {name.charAt(0).toUpperCase()}
            </Avatar.Fallback>
          </Avatar.Root>

          <p className="font-manrope font-medium text-[#7A8696] text-[9px] leading-[10px]">{`${name} ${lastName}`}</p>
        </div>
      </div>
      <div className="flex flex-col justify-center">{''}</div>
    </button>
  )
}

export const EditorHistoryDrawer = NiceModal.create(() => {
  const [showContentId, setShowContentId] = useState<string | null>(null)
  const [selectedWebview, setSelectedWebview] = useState<'desktop' | 'mobilePortrait'>('desktop')
  const { visible, remove } = useModal()

  const { snapshot: pageSnapshot } = usePageContext()

  const page = pageSnapshot.show.data!

  const editorBaseUrl = import.meta.env.VITE_EDITOR3_BASE_URL
  const iframeUrl = new URL('preview', editorBaseUrl)
  page.id && iframeUrl.searchParams.set('pageId', page.id)
  page.slug && iframeUrl.searchParams.set('pageSlug', page.slug)
  page.projectSlug && iframeUrl.searchParams.set('projectSlug', page.projectSlug)
  showContentId && iframeUrl.searchParams.set('contentId', showContentId)

  const { data } = useVersionListQuery({ pageId: page.id })
  const { mutateAsync: changeVersion, isPending } = useVersionChangeMutation()

  const tabs: TabSwitchProps<'desktop' | 'mobilePortrait'>['tabs'] = [
    {
      value: 'desktop',
      content(selected) {
        return <Desktop className={tabStyles({ selected })} />
      },
      onSelect(newValue) {
        setSelectedWebview(newValue)
      },
    },
    {
      value: 'mobilePortrait',
      content(selected) {
        return <Mobile className={tabStyles({ selected })} />
      },
      onSelect(newValue) {
        setSelectedWebview(newValue)
      },
    },
  ]

  function handleClose() {
    remove()
  }

  function handleChangeVersion() {
    if (showContentId) {
      changeVersion({
        id: showContentId,
        data: {
          pageId: page.id,
        },
      })
        .then(() => {
          void toast({
            title: 'Versão restaurada com sucesso',
            type: 'success',
          })
          window.top?.postMessage('cm-editor/reload', '*')
        })
        .catch(() => {
          void toast({
            title: 'Erro ao restaurar a versão',
            type: 'error',
          })
        })
    }
  }

  useEffect(() => {
    if (data && data.length > 0) {
      setShowContentId(data[0]?.id!)
    }
  }, [data])

  return (
    <Sheet open={visible} onOpenChange={handleClose}>
      <SheetContent className="!max-w-full w-full bg-transparent p-0" side="left">
        <div className="h-screen items-center justify-center">
          <div className="flex h-[60px] w-full justify-between gap-2 bg-white px-5">
            <div className="flex gap-[32px]">
              <button
                type="button"
                className="flex items-center gap-2 font-extrabold font-manrope text-black-base text-sm"
                onClick={handleClose}
              >
                <ArrowDown className="rotate-90 stroke-black-base" /> Voltar
              </button>

              <div className="flex items-center gap-4">
                <TabSwitch
                  tabs={tabs}
                  selectedValue={selectedWebview}
                  classNameButtonTabs="px-[16px] py-[6.4px]"
                />
              </div>
            </div>

            <div className="flex items-center">
              <h4 className="font-extrabold text-[15px] text-black-base uppercase leading-5">
                Histórico de versões
              </h4>
            </div>

            <div className="flex items-center">
              <Button
                disabled={showContentId === null || isPending}
                type="button"
                variant="outline"
                className={cn(
                  'h-[32px] min-w-[128px] max-w-[128px] border-gray-400 py-2 font-manrope font-semibold text-[11px] text-black-base leading-3 hover:border-gray-500',
                  {
                    'border-gray-300 text-gray-500': false,
                  },
                )}
                onClick={handleChangeVersion}
              >
                Restaurar versão
              </Button>
            </div>
          </div>

          <div
            className="flex gap-[74px] bg-gray-100"
            style={{
              height: 'calc(100% - 60px)',
            }}
          >
            <div className="flex w-full max-w-[354px] bg-white p-6">
              <div
                className={cn('flex w-full flex-col overflow-y-auto', {
                  'justify-center': data?.length === 0,
                })}
              >
                {data?.map((version, index) => (
                  <HistoryItem
                    key={version.id}
                    itemVersion={version}
                    isFirst={index === 0}
                    isLast={index === data.length - 1}
                    selected={showContentId === version.id}
                    onClick={() => setShowContentId(version.id)}
                  />
                ))}

                {data?.length === 0 && (
                  <div className="flex items-center justify-center">
                    <div className="flex max-w-[253px] flex-col items-center gap-4">
                      <ClockTime className="text-[#494B4F]" />
                      <div className="flex flex-col gap-4">
                        <p className="text-start font-manrope font-semibold text-[15px] text-gray-900 leading-4">
                          <strong>Não há histórico disponível ainda.</strong> Clique no botão{' '}
                          <strong>Salvar</strong> no canto superior direito para criar uma nova
                          versão.
                        </p>
                        <p className="text-start font-manrope font-semibold text-[15px] text-gray-900 leading-4">
                          Você pode armazenar até <strong>10 versões</strong>. Ao atingir esse
                          limite, a versão mais antiga será substituída automaticamente pela nova.
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="flex w-full justify-center pr-2">
              {showContentId && (
                <iframe
                  title="Editor Preview"
                  src={iframeUrl.toString()}
                  className="max-w-[1920px] transition-all duration-700"
                  style={{
                    width: selectedWebview === 'desktop' ? '100%' : '375px',
                    height: '100%',
                  }}
                />
              )}
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
})
