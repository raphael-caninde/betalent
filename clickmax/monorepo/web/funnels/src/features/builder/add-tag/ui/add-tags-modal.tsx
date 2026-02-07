import { Button, Input, Modal } from '@clickmax/ui'
import NiceModal, { useModal } from '@ebay/nice-modal-react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useCreateTagMutation } from '@/entities/tag/model/use-create-tag-mutation'
import { useListTagsQuery } from '@/entities/tag/model/use-list-tags-query'
import { delayRemoveSheet } from '@/shared/lib/delay'
import { FunnelTagItem } from '@/shared/ui/funnel-tag'
import { PlusThin } from '@/shared/ui/icons'
import { InputClassStyle } from '@/shared/ui/input'
import { InputGroup } from '@/shared/ui/input-group'
import { Label } from '@/shared/ui/label'
import { HeaderTextModal } from '@/shared/ui/modal/header-text-modal'
import { appToast } from '@/shared/ui/toast'

type Tag = { id: string; name: string }

interface AddTagsModalProps {
  onAdd: (tags: Tag[]) => void
  tags?: Tag[]
}

export const AddTagsModal = NiceModal.create(({ onAdd, tags: tagsSeleted }: AddTagsModalProps) => {
  const { visible, hide, remove } = useModal()
  const { t } = useTranslation()
  const translations = t('addLabel', { returnObjects: true })
  const { data: tags } = useListTagsQuery()
  const { mutateAsync: createTag, isPending, isSuccess, isError } = useCreateTagMutation()
  const [selectedTags, setSelectedTags] = useState<Tag[]>([])
  const [input, setInput] = useState('')
  function handleClose(resolve?: boolean) {
    delayRemoveSheet(remove)
    void hide()
    if (resolve) onAdd(selectedTags)
  }
  async function handleAddClick() {
    await createTag({ name: input })
    setInput('')
  }

  useEffect(() => {
    if (isSuccess) {
      appToast.success({
        title: t('common.success'),
        description: '',
      })
    }
    if (isError) {
      appToast.error({
        title: 'Oops',
        description: t('common.errors.INTERNAL_ERROR'),
      })
    }
  }, [isSuccess, isError, t])

  useEffect(() => {
    if (tagsSeleted?.length) {
      setSelectedTags(tagsSeleted)
    }
  }, [tagsSeleted])

  return (
    <Modal.Root open={visible} onOpenChange={handleClose}>
      <Modal.Portal>
        <Modal.Overlay
          onClick={() => {
            handleClose()
          }}
        />
        <Modal.Content
          className={
            'mx-4 h-full max-h-[800px] w-full max-w-[800px] items-start rounded-3xl bg-gradient-to-b from-[#FAFAFA] to-[#FFFFFF] p-10 transition-all'
          }
        >
          <HeaderTextModal title={translations.title} onChangeClick={() => handleClose(false)} />

          <div className="mt-6 flex w-full items-center gap-2">
            <InputGroup>
              <Label>{translations.label}</Label>
              <Input.Field
                size="small"
                className={InputClassStyle()}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={translations.placeholder}
              />
            </InputGroup>

            <button
              type="button"
              className="flex h-[44px] min-w-[159px] cursor-pointer items-center gap-2 self-end rounded-full border border-[#ffffffb8] bg-[#FAFAFA] px-3 py-1.5 font-inter font-medium text-neutral-ultra-dark text-sm leading-[120%] shadow-switch"
              disabled={!input || isPending}
              onClick={() => void handleAddClick()}
            >
              {translations.createButton}
              <PlusThin />
            </button>
          </div>
          <div className="mt-6 mb-6 h-[1px] w-full bg-gray-200" />
          <p>Selecionar rótulos</p>
          <div className="custom-scrollbar flex max-h-[300px] w-full flex-col gap-1 overflow-auto">
            {tags?.map((tag) => (
              <FunnelTagItem
                key={tag.id}
                selected={!!selectedTags.find((current) => current.id === tag.id)}
                onClick={() =>
                  setSelectedTags((current) =>
                    current.find((currentTag) => currentTag.name === tag.name)
                      ? current.filter((currentLabel) => currentLabel.name !== tag.name)
                      : [...current, { name: tag.name, id: tag.id }],
                  )
                }
              >
                {tag.name}
              </FunnelTagItem>
            ))}
          </div>
          <div className="mt-6 flex w-full justify-end gap-2">
            <Button
              size="small"
              className="mt-auto min-w-[152px] self-center"
              onClick={() => handleClose()}
              variant="outlined"
            >
              {translations.cancel}
            </Button>

            <Button
              size="small"
              className="mt-auto min-w-[152px] self-center"
              onClick={() => handleClose(true)}
            >
              {translations.submit}
            </Button>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
})
