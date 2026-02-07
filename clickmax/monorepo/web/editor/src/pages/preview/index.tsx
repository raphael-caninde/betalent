import GjsEditor, { Canvas } from '@grapesjs/react'
import { usePlugin as handlePlugin } from 'grapesjs'
import { useEffect, useMemo } from 'react'
import { baseEditorConfig, baseEditorPlugins } from '@/entities/editor/model/base-config'
import { useEditorContext } from '@/entities/editor/model/context'
import { useUiContext } from '@/entities/editor/model/ui/use-ui-context'
import { getCssRaw } from '@/entities/style-guide/lib/get-css-raw'
import { useStyleGuideContext } from '@/entities/style-guide/model/context'
import { styleGuideMock } from '@/entities/style-guide/model/mock'
import { loadStyleGuide } from '@/features/editor/load-style-guide'
import type { VersionContentItem } from '@/shared/api/editor-repository'
import { getCurrentQueryParams } from '@/shared/lib/location-helpers'
import { useVersionShowQuery } from '@/shared/model/version/use-version-queries'
import { FullScreenLoadingService } from '@/shared/ui/loading/full-screen-loading-service'

function PreviewBase({ model }: VersionContentItem['model']) {
  const { actions: uiActions, snapshot: uiSnapshot } = useUiContext()
  const { snapshot: styleGuideSnapshot } = useStyleGuideContext()
  const { actions: editorActions, snapshot: editorSnapshot } = useEditorContext()

  const plugins = useMemo(() => {
    return baseEditorPlugins?.concat(
      handlePlugin(loadStyleGuide, {
        link: styleGuideSnapshot.list.data[0]!.cssPath,
      }),
    )
  }, [styleGuideSnapshot.list.data])

  useEffect(() => {
    function handleLoadingPlugin(event: CustomEvent<string>) {
      editorActions.loadPlugin(event.detail)
    }

    window.addEventListener('loadplugin', handleLoadingPlugin)

    return () => window.removeEventListener('loadplugin', handleLoadingPlugin)
  }, [editorActions])

  useEffect(() => {
    if (!uiSnapshot.firstLoading) return

    FullScreenLoadingService.show()

    const loadedPlugins = editorSnapshot.loadedPlugins

    let timeout: NodeJS.Timeout

    if (loadedPlugins.size > 0) {
      timeout = setTimeout(() => {
        FullScreenLoadingService.hide()
        uiActions.setFirstLoading(false)
      }, 2000)
    }

    return () => clearTimeout(timeout)
  }, [editorSnapshot.loadedPlugins, uiSnapshot.firstLoading, uiActions])

  return (
    <GjsEditor
      style={{ height: '100vh !important' }}
      {...baseEditorConfig}
      {...{
        showOffsets: false,
        showOffsetsSelected: false,
        options: {
          height: '100vh',
          storageManager: {
            autosave: true,
            type: 'local',
          },
        },
        canvas: {
          infiniteCanvas: false,
          customSpots: {
            hover: false,
            select: false,
            spacing: false,
          },
          notTextable: ['input[type=checkbox]', 'input[type=radio]'],
        },
      }}
      plugins={plugins}
      onEditor={(editor) => {
        editor.onReady(() => {
          editor.loadProjectData(model)
          editor.editor.setEditing(false)
          editor.Canvas.setZoom(100)
          editor.editor.set('editable', false)
          editor.runCommand('preview')
          editor.Canvas.removeSpots()
        })
      }}
    >
      <div className="h-[100%] w-full">
        <Canvas style={{ minWidth: '375px' /* pointerEvents: 'none' */ }} />
      </div>
    </GjsEditor>
  )
}

export function PreviewPage() {
  const { snapshot: styleGuideSnapshot, actions: styleGuideActions } = useStyleGuideContext()
  const { actions: editorActions } = useEditorContext()

  const queryParams = getCurrentQueryParams()
  const contentId = queryParams.get('contentId')!
  const { data } = useVersionShowQuery({
    contentId: contentId,
  })

  useEffect(() => {
    async function list() {
      const { data: styleGuides } = await styleGuideActions.list()

      if (!styleGuides) return

      const queryParams = getCurrentQueryParams()
      const pageId = queryParams.get('pageId')!

      const currentPageHasStyleGuide = !!styleGuides.find((styleGuide) =>
        styleGuide.pages.includes(pageId),
      )

      if (!styleGuides.length) {
        const { data: createdStyleGuide } = await styleGuideActions.create({
          configs: styleGuideMock,
          css: getCssRaw(styleGuideMock),
          name: 'Padrão',
        })

        if (!createdStyleGuide) return

        void editorActions.update(pageId, {
          styleGuideId: createdStyleGuide.id,
        })

        return
      }

      if (!currentPageHasStyleGuide) {
        void editorActions.update(pageId, {
          styleGuideId: styleGuides[0]!.id,
        })
      }
    }

    void list()
  }, [])

  if (!styleGuideSnapshot.list.data.length) return null
  if (data?.model === undefined) return null

  return <PreviewBase model={data.model} />
}
