import GjsEditor, { Canvas, WithEditor } from '@grapesjs/react'
import type { Component, Editor } from 'grapesjs'
import { usePlugin as handlePlugin } from 'grapesjs'
import { useEffect, useMemo } from 'react'
import {
  addVisibilitySpot,
  limitComponentHeightIfExceeded,
} from '@/entities/editor/lib/editor-helpers'
import { baseEditorConfig, baseEditorPlugins } from '@/entities/editor/model/base-config'
import { useEditorContext } from '@/entities/editor/model/context'
import { useUiContext } from '@/entities/editor/model/ui/use-ui-context'
import { getCssRaw } from '@/entities/style-guide/lib/get-css-raw'
import { useStyleGuideContext } from '@/entities/style-guide/model/context'
import { styleGuideMock } from '@/entities/style-guide/model/mock'
import { CreateFolder } from '@/features/asset-folder/create-folder'
import { FolderSettings } from '@/features/asset-folder/folder-settings'
import { AssetsGallery } from '@/features/assets/files/ui'
import { ImageGallery } from '@/features/assets/image-gallery/ui'
import { loadStyleGuide } from '@/features/editor/load-style-guide'
import { PagePublishModal } from '@/features/editor/page-publish'
import { PageSettings } from '@/features/page/page-settings/ui/settings'
import { createCustomEvent } from '@/shared/lib/create-custom-event'
import { getCurrentQueryParams } from '@/shared/lib/location-helpers'
import { FullScreenLoadingService } from '@/shared/ui/loading/full-screen-loading-service'
import EditWarningModal from '@/shared/ui/warning-modal'
import { EditorCanvasControls } from '@/widgets/editor-canvas-controls'
import { EditorCanvasSpot } from '@/widgets/editor-canvas-spot'
import { EditorHistoryDrawer } from '@/widgets/editor-history-drawer'
import { EditorLeftSidebar } from '@/widgets/editor-left-sidebar'
import { EditorRightCheckout } from '@/widgets/editor-right-checkout'
import { EditorRightSidebar } from '@/widgets/editor-right-sidebar'
import { EditorRte } from '@/widgets/editor-rte'
import { EditorTopbar } from '@/widgets/editor-topbar'

function handleWrapperHeight(editor: Editor) {
  setTimeout(() => {
    const wrapperModel = editor.getWrapper()

    if (!wrapperModel) return

    const wrapperElement = wrapperModel.getEl()
    const wrapperView = wrapperModel.view

    if (!wrapperElement || !wrapperView) return

    if (wrapperElement.offsetHeight <= 24) {
      // estou aplicando apenas na view, ou seja, isso não altera o html final
      wrapperView.el.style.minHeight = '500px'
    } else {
      wrapperView.el.style.removeProperty('min-height')
    }
  }, 10)
}

function EditorBase() {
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
      {...baseEditorConfig}
      plugins={plugins}
      onEditor={(editor) => {
        editor.onReady(() => {
          editor.Canvas.setZoom(100)

          handleWrapperHeight(editor)

          editor.on('component:remove component:add undo redo', () => handleWrapperHeight(editor))

          window.addEventListener('unselectcomponent', () => {
            editor.select()
          })

          editor.on('component:update', (component: Component) => {
            limitComponentHeightIfExceeded(component)
          })

          editor.Commands.add('change:visibility', (_, __, { component }) => {
            if (!component) return

            addVisibilitySpot(editor, component)
          })
        })
      }}
    >
      <div className="w-full">
        <WithEditor>
          <EditorTopbar />
        </WithEditor>

        <div
          className="flex w-full bg-gray-100"
          onClick={() => {
            uiActions.setShowRightMenu(false)
            uiActions.setLeftMenuMode(null)
            window.dispatchEvent(createCustomEvent('unselectcomponent', {}))
          }}
        >
          <WithEditor>
            <EditorLeftSidebar />
          </WithEditor>

          <div className="relative w-full overflow-hidden">
            <Canvas style={{ minWidth: '500px' }} />

            <div onClick={(e) => e.stopPropagation()}>
              <WithEditor>
                <EditorCanvasSpot />
              </WithEditor>
            </div>
          </div>

          <div onClick={(e) => e.stopPropagation()}>
            <WithEditor>
              <EditorRightCheckout />
              <EditorRightSidebar />
            </WithEditor>
          </div>

          <div onClick={(e) => e.stopPropagation()}>
            <WithEditor>
              <EditorRte />
              <EditorCanvasControls />
            </WithEditor>
          </div>
        </div>
      </div>

      <ImageGallery id="image-gallery" />
      <CreateFolder id="create-folder" />
      <FolderSettings id="folder-settings" />
      <PageSettings id="page-settings" />
      <AssetsGallery id="assets-gallery" />
      <PagePublishModal id="page-publish" />
      <EditorHistoryDrawer id="editor-history-drawer" />
    </GjsEditor>
  )
}

export function EditorPage() {
  const { snapshot: styleGuideSnapshot, actions: styleGuideActions } = useStyleGuideContext()
  const { actions: editorActions } = useEditorContext()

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

  return (
    <>
      <EditorBase />
      <EditWarningModal />
    </>
  )
}
