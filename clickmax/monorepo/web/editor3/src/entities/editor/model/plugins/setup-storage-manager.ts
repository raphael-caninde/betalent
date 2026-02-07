import type { Editor } from 'grapesjs'
import { AppError } from '@/shared/lib/app-error'
import { getCurrentQueryParams } from '@/shared/lib/location-helpers'
import { EditorRepositoryImpl } from '../../api/repository'
import { CodeManager, getHtml } from '../../lib/editor-helpers'
import { EditorServiceImpl } from '../service'

const editorService = new EditorServiceImpl({
  repository: new EditorRepositoryImpl(),
})

const fallbackData = {
  assets: [],
  styles: [],
  pages: [{ component: '<body></body>' }],
}

export function setupStorageManager(editor: Editor) {
  const queryParams = getCurrentQueryParams()
  const pageId = queryParams.get('pageId')!

  let timeout: NodeJS.Timeout

  editor.Storage.add('remote', {
    async load() {
      try {
        const projectData = await editorService.loadPage(pageId)

        if (projectData.pages) {
          return projectData
        }

        return fallbackData
      } catch (error) {
        AppError.parse('Load Page', error)

        return fallbackData
      }
    },

    store(data) {
      clearTimeout(timeout)

      timeout = setTimeout(() => {
        editor.trigger('storage:store:loading', data)
        editorService
          .savePage(pageId, {
            model: data,
            css: CodeManager.clearStyleGuide(editor.Css.getAll()),
            html: getHtml(editor),
            isAutoSave: true,
          })
          .then(() => {
            editor.trigger('storage:store:done', data)
          })
          .catch(() => {
            editor.trigger('storage:store:error', 'error')
          })
      }, 500)

      return Promise.resolve(data)
    },
  })
}
