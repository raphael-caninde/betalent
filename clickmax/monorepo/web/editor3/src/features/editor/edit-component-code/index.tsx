import NiceModal, { useModal } from '@ebay/nice-modal-react'
import { useEditor } from '@grapesjs/react'
import type { Component } from 'grapesjs'
import { HtmlValidate } from 'html-validate/browser'
import { useState } from 'react'
import { CodeManager } from '@/entities/editor/lib/editor-helpers'
import { CodeField } from '@/entities/editor/ui/code-field'
import { toast } from '@/shared/lib/toast'
import { ModalBase, ModalContainer, ModalHeader } from '@/shared/ui/modal'

export const EditComponentCode = NiceModal.create(() => {
  const editor = useEditor()
  const { visible, remove } = useModal()

  const selectedComponent = editor.getSelected()!

  const [css, setCss] = useState(
    CodeManager.cssFromMatchedRules(selectedComponent, editor.Css.getAll()),
  )
  const [html, setHtml] = useState(selectedComponent.toHTML())

  function handleClose() {
    void remove()
  }

  const handleSave = async () => {
    try {
      const htmlvalidate = new HtmlValidate({
        rules: {
          'void-style': 'off',
        },
      })

      const code = `${html}<style>${css}</style>`
      const report = await htmlvalidate.validateString(code)
      if (!report.valid) {
        toast({
          type: 'error',
          title: 'Verifique o código que você inseriu',
          description: `Erro:\n ${report.results.map((result) => result.messages.map((msg) => msg.message).join(',')).join(',\n')}`,
        })

        return
      }

      const component = selectedComponent.replaceWith(code as unknown as Component)

      editor.select(component)
      handleClose()
    } catch (_error) {}
  }

  return (
    <ModalBase open={visible} onClose={handleClose} contentClassName="max-w-[1336px]">
      <ModalContainer>
        <ModalHeader title="Editor de código">
          <button
            className="cm-btn cm-btn-small cm-text-default min-w-[150px] bg-primary-600 font-bold text-white"
            onClick={handleSave}
          >
            Salvar
          </button>
        </ModalHeader>
        <div className="p-6">
          <div className="grid h-full w-full grid-cols-2 gap-3">
            <CodeField
              label="Html"
              value={html}
              language="html"
              onChange={(value) => setHtml(value || '')}
              className="h-[400px]"
            />
            <CodeField
              label="Css"
              value={css}
              language="css"
              className="h-[400px]"
              onChange={(value) => setCss(value || '')}
            />
          </div>
        </div>
      </ModalContainer>
    </ModalBase>
  )
})

EditComponentCode.displayName = 'EditComponentCode'
