import NiceModal from '@ebay/nice-modal-react'
import { DevicesProvider, useEditor } from '@grapesjs/react'
import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { tv } from 'tailwind-variants'
import { CodeManager, getHtml, handleFrameSize } from '@/entities/editor/lib/editor-helpers'
import type { EditorEventListener } from '@/entities/editor/lib/use-listen-editor-event'
import { useListenEditorEvent } from '@/entities/editor/lib/use-listen-editor-event'
import { useEditorContext } from '@/entities/editor/model/context'
import { usePageContext } from '@/entities/page/model/context'
import { SelectPageAI } from '@/features/ai/generate-text-ai/ui/page-ai/select-page-ai'
import { cn } from '@/shared/lib/classnames'
import { getCurrentQueryParams } from '@/shared/lib/location-helpers'
import { toast } from '@/shared/lib/toast'
import { Button } from '@/shared/ui/button'
import {
  ArrowDown,
  ClockTime,
  Desktop,
  EyeVisible,
  Loader,
  Mobile,
  Redo,
  Settings,
  Undo,
} from '@/shared/ui/icons'
import { TabSwitch, type TabSwitchProps } from '@/shared/ui/tab-switch'
import { Popup } from './popup'

const tabStyles = tv({
  base: 'h-[19.2px] w-[19.2px] transition-colors duration-300',
  variants: {
    selected: {
      true: 'stroke-white',
      false: 'stroke-gray-700',
    },
  },
})

const actionsStyles = tv({
  base: 'flex h-[28px] min-h-[28px] w-[28px] min-w-[28px] items-center justify-center self-center rounded align-middle text-black-base transition-colors hover:bg-gray-200 hover:text-primary-600 disabled:pointer-events-none disabled:opacity-50 [&_svg]:h-5 [&_svg]:w-5',
  variants: {
    active: {
      true: 'bg-gray-200 text-primary-600',
    },
  },
})

export function EditorTopbar() {
  const { actions: editorActions, snapshot: editorSnapshot } = useEditorContext()
  const { snapshot: pageSnapshot } = usePageContext()

  const { t } = useTranslation()
  const [renderTrigger, setRenderTrigger] = useState(0)
  const [loadingSavePage, setLoadingSavePage] = useState(false)
  const [handleSavePageLoading, setHandleSavePageLoading] = useState(false)
  const editor = useEditor()
  const queryClient = useQueryClient()
  const currentPage = pageSnapshot.show.data!

  const undoManager = editor.UndoManager
  const hasUndo = renderTrigger ? undoManager.hasUndo() : false
  const hasRedo = renderTrigger ? undoManager.hasRedo() : false

  const listeners = useMemo<Array<EditorEventListener>>(() => {
    return [
      {
        event: 'update',
        callback: () => {
          setRenderTrigger((current) => current + 1)
        },
      },
      {
        event: 'storage:store:loading',
        callback: () => {
          editorActions.updateLoaderSavePage(true)
        },
      },
      {
        event: 'storage:store:done',
        callback: () => {
          editorActions.updateLoaderSavePage(false)
        },
      },
    ]
  }, [])

  useListenEditorEvent(listeners)

  async function handleSavePage() {
    const queryParams = getCurrentQueryParams()

    editor.UndoManager.skip(() => {
      editor
        .getWrapper()
        ?.forEachChild((child) => child.removeAttributes(['data-buffer', 'data-metadata']))
    })
    setHandleSavePageLoading(true)
    const response = await editorActions.savePage(queryParams.get('pageId')!, {
      css: CodeManager.clearStyleGuide(editor.Css.getAll()),
      html: getHtml(editor),
      model: editor.storeData(),
      isAutoSave: false,
    })
    setHandleSavePageLoading(false)

    if (response.error) {
      toast({
        type: 'error',
        title: 'Oops!',
        description: 'Ocorreu um erro ao salvar sua página, tente novamente em alguns minutos.',
      })
      return
    }
    void queryClient.invalidateQueries({
      queryKey: ['version-list'],
    })
    toast({
      type: 'success',
      title: 'Página salva!',
      description: 'Sua página foi salva com sucesso.',
    })
  }

  useEffect(() => {
    let timer: NodeJS.Timeout

    if (handleSavePageLoading) {
      setLoadingSavePage(true)
    } else {
      timer = setTimeout(() => {
        setLoadingSavePage(false)
      }, 1000)
    }

    return () => clearTimeout(timer)
  }, [handleSavePageLoading])

  return (
    <header
      id="cm-topbar"
      className="flex h-[60px] w-full items-center justify-between gap-2 border-gray-200 border-b bg-gray-base px-6 py-4"
    >
      <div className="flex gap-[32px]">
        <button
          className="flex items-center gap-2 font-extrabold font-manrope text-black-base text-sm"
          onClick={() => window.top?.postMessage('cm-editor/leave', '*')}
        >
          <ArrowDown className="rotate-90 stroke-black-base" /> Voltar
        </button>

        <div className="flex items-center gap-4">
          <DevicesProvider>
            {({ select, selected: selectedValue }) => {
              const tabs: TabSwitchProps<'desktop' | 'mobilePortrait'>['tabs'] = [
                {
                  value: 'desktop',
                  content(selected) {
                    return <Desktop className={tabStyles({ selected })} />
                  },
                  onSelect(newValue) {
                    select(newValue)
                    handleFrameSize(true)
                  },
                },
                {
                  value: 'mobilePortrait',
                  content(selected) {
                    return <Mobile className={tabStyles({ selected })} />
                  },
                  onSelect(newValue) {
                    select(newValue)
                    handleFrameSize(false)
                  },
                },
              ]

              return (
                <TabSwitch
                  tabs={tabs}
                  selectedValue={selectedValue as 'desktop' | 'mobilePortrait'}
                  classNameButtonTabs="px-[16px] py-[6.4px]"
                />
              )
            }}
          </DevicesProvider>

          <a
            href={`https://${currentPage.domainName}/${currentPage.slug}?preview=true`}
            target="_blank"
            rel="noreferrer"
            className={cn(
              actionsStyles(),
              'flex w-[76px] items-center gap-1 font-manrope font-semibold text-[11px] leading-4',
            )}
          >
            <EyeVisible className="h-5 w-5 stroke-current" /> Ver prévia
          </a>
        </div>
      </div>

      <div className="flex gap-6">
        <div className="flex items-center justify-center gap-6">
          <Popup />

          <SelectPageAI />
        </div>
        <div className="min-h-full w-[1px] bg-gray-400" />

        <button onClick={() => void NiceModal.show('page-settings')} className={actionsStyles()}>
          <Settings className="stroke-current" />
        </button>

        <div className="min-h-full w-[1px] bg-gray-400" />

        <button
          onClick={() => {
            undoManager.undo()
          }}
          disabled={!hasUndo}
          className={actionsStyles()}
        >
          <Undo className="stroke-current" />
        </button>
        <button
          disabled={!hasRedo}
          onClick={() => {
            undoManager.redo()
          }}
          className={actionsStyles()}
        >
          <Redo className="stroke-current" />
        </button>

        <button
          onClick={() => {
            void NiceModal.show('editor-history-drawer')
          }}
          className={actionsStyles()}
        >
          <ClockTime className="text-[#494B4F]" />
        </button>

        <div className="min-h-full w-[1px] bg-gray-400" />

        <div className="flex items-center gap-2">
          <Button
            disabled={loadingSavePage}
            className={cn(
              'min-w-[128px] max-w-[128px] border-gray-400 py-2 font-manrope font-semibold text-[11px] text-black-base leading-3 hover:border-gray-500',
              {
                'border-gray-300 text-gray-500': loadingSavePage,
              },
            )}
            onClick={() => void handleSavePage()}
            variant="outline"
            type="button"
          >
            {loadingSavePage ? (
              <div className="flex items-center gap-[6px]">
                Salvando... <Loader className="animate-spin text-primary-700" />
              </div>
            ) : (
              t('saveButtonLabel')
            )}
          </Button>

          <Button
            disabled={editorSnapshot.publish.isLoading}
            className="cm-text-default min-w-[128px] max-w-[128px] py-2 font-bold"
            onClick={() => {
              void NiceModal.show('page-publish')
            }}
          >
            {t('publishPageLabel')}
          </Button>
        </div>
      </div>
    </header>
  )
}
