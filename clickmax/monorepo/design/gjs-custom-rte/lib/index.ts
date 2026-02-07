import type { Plugin, RichTextEditorAction } from 'grapesjs'
import * as actions from './actions'

const customRte: Plugin = (editor) => {
  const editorRte = editor.RichTextEditor

  editorRte.getConfig().custom = true

  editor.onReady(() => {
    const allRte = [...editorRte.getAll()]

    const rteToRemove = allRte.map(({ name }) => name)

    for (const rteName of rteToRemove) {
      editorRte.remove(rteName)
    }

    function addRte(name: string, options?: Partial<RichTextEditorAction> | undefined) {
      editorRte.add(name, {
        ...allRte.find((rte) => rte.name === name),
        ...options,
      })
    }

    Object.values(actions)
      .sort((a, b) => a.order - b.order)
      .forEach(({ name, ...rest }) => addRte(name, rest))
  })
}

export default customRte
