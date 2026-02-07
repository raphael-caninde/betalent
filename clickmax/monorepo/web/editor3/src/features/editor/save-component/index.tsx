import NiceModal, { useModal } from '@ebay/nice-modal-react'
import { useEditor } from '@grapesjs/react'
import { domToPng } from 'modern-screenshot'
import { useEffect, useRef, useState } from 'react'
import { CodeManager } from '@/entities/editor/lib/editor-helpers'
import { UserComponentStore } from '@/entities/user/lib/user-component-store'
import { toast } from '@/shared/lib/toast'
import { Button } from '@/shared/ui/button'
import { ModalBase, ModalContainer, ModalHeader } from '@/shared/ui/modal'

function transformToSlug(value: string): string {
  const slug = value.replace(/[^\w\s]/g, '-')
  const finalSlug = slug.replace(/\s+/g, '-')

  return finalSlug.toLowerCase()
}

export const SaveComponent = NiceModal.create(() => {
  const [name, setName] = useState('')
  const [preview, setPreview] = useState<string>('')
  const [media, setMedia] = useState('')
  const previewRef = useRef<HTMLDivElement>(null)

  const editor = useEditor()
  const { visible, remove } = useModal()

  const selectedComponent = editor.getSelected()!

  function handleClose() {
    void remove()
  }

  const handleSave = () => {
    if (selectedComponent) {
      const clonedComponent = editor.getSelected()!.clone()
      const clonedComponentParsed = JSON.parse(JSON.stringify(clonedComponent))

      editor.addComponents(clonedComponent)

      const clonedComponentCss = CodeManager.cssFromMatchedRules(
        clonedComponent,
        editor.Css.getAll(),
      )
      clonedComponent.remove()

      UserComponentStore.add({
        slug: transformToSlug(name),
        label: name,
        model: clonedComponentParsed,
        css: clonedComponentCss,
        media,
      })
    }

    handleClose()
    toast({
      title: 'Componente salvo',
      description: 'O seu componente foi salvo com sucesso!',
    })
  }

  useEffect(() => {
    if (selectedComponent) {
      const componentHtml = selectedComponent.toHTML()

      const code = `${componentHtml}<style>${CodeManager.cssFromMatchedRules(
        selectedComponent,
        editor.Css.getAll(),
      )}</style>`

      setPreview(code)
    }
  }, [selectedComponent, editor])

  useEffect(() => {
    async function getImage() {
      const data = await domToPng(previewRef.current!)

      setMedia(data)
    }

    if (preview) {
      void getImage()
    }
  }, [preview])

  return (
    <ModalBase open={visible} onClose={handleClose} contentClassName="max-w-[640px]">
      <ModalContainer>
        <ModalHeader title="Salvar componente">
          <Button onClick={handleSave} disabled={!name} className="w-full max-w-[166px]">
            Salvar
          </Button>
        </ModalHeader>
        <div className="px-6 py-8">
          <div className="flex flex-col gap-4">
            <label
              htmlFor="component-name"
              className="font-semibold text-black-base text-sm tracking-tighter"
            >
              Nome do componente *
            </label>
            <input
              className="rounded-[50px] border border-gray-400 bg-white px-6 py-3 font-medium text-black-base text-sm placeholder:text-gray-500"
              type="text"
              placeholder="Digite aqui..."
              id="component-name"
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-4 pt-12">
            <p className="font-semibold text-black-base text-sm tracking-tighter">
              Preview do componente
            </p>
            <div
              className="relative flex items-center justify-center rounded-2xl bg-gray-100 py-6"
              // biome-ignore lint/security/noDangerouslySetInnerHtml: Safe content
              dangerouslySetInnerHTML={{
                __html: `<div style='max-width: 420px';>${preview}</div>`,
              }}
              ref={previewRef}
            />
          </div>
        </div>
      </ModalContainer>
    </ModalBase>
  )
})

SaveComponent.displayName = 'SaveComponent'
