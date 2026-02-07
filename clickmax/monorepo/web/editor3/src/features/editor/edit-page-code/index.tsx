import NiceModal, { useModal } from '@ebay/nice-modal-react'
import { useEditor } from '@grapesjs/react'
import { HtmlValidate } from 'html-validate/browser'
import { useState } from 'react'
import { CodeField } from '@/entities/editor/ui/code-field'
import { toast } from '@/shared/lib/toast'
import { ModalBase, ModalContainer, ModalHeader } from '@/shared/ui/modal'

export const EditPageCode = NiceModal.create(() => {
  const editor = useEditor()

  const { visible, remove } = useModal()

  function handleClose() {
    void remove()
  }

  const [content, setContent] = useState(
    `${editor.getHtml()}<style>${editor.getCss({ keepUnusedStyles: true }) || ''}</style>`,
  )

  const importContent = async () => {
    try {
      const htmlvalidate = new HtmlValidate({
        rules: {
          'void-style': 'off',
        },
      })
      const report = await htmlvalidate.validateString(content)
      if (!report.valid) {
        toast({
          type: 'error',
          title: 'Verifique o código que você inseriu',
          description: `Erro:\n ${report.results.map((result) => result.messages.map((msg) => msg.message).join(',')).join(',\n')}`,
        })

        return
      }

      editor.Css.clear()
      editor.setComponents(content.trim())
    } catch (_error) {}
  }

  return (
    <ModalBase open={visible} onClose={handleClose} contentClassName="max-w-[1336px]">
      <ModalContainer>
        <ModalHeader title="Editor de código">
          <button
            className="cm-btn cm-btn-small cm-text-default min-w-[150px] bg-primary-600 font-bold text-white"
            onClick={() => {
              importContent()
            }}
          >
            Salvar
          </button>
        </ModalHeader>
        <div className="h-full p-6">
          <div>
            <CodeField
              value={content}
              language="html"
              onChange={(value) => setContent(value || '')}
              className="h-[400px]"
            />
          </div>
        </div>
      </ModalContainer>
    </ModalBase>
  )
})

EditPageCode.displayName = 'EditPageCode'
