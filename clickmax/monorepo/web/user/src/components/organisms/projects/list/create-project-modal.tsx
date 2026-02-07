import { Button, Input, Modal } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { zodResolver } from '@hookform/resolvers/zod'
import * as IconPhosphor from '@phosphor-icons/react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { z } from 'zod'
import Icons from '@/components/atoms/icons'
import { useSheet } from '@/hook/use-sheet'
import {
  useChangeDefaultProjectMutation,
  useCreateProjectMutation,
} from '@/services/projects/use-projects-mutations'
import { cn } from '@/shared/lib/classnames'
import { setDefaultProject } from '@/utils/set-default-project'

const resolver = z.object({
  projectName: z.string(),
})

export const CreateProjectModal = NiceModal.create(() => {
  const { t: translations } = useTranslation()
  const t = translations('Project.Create', { returnObjects: true })

  const { visible, close } = useSheet()

  const { mutateAsync: createProject, isPending } = useCreateProjectMutation()
  const { mutateAsync: changeDefaultProject } = useChangeDefaultProjectMutation()

  const handleClose = () => close()

  const { register, handleSubmit, watch } = useForm<z.infer<typeof resolver>>({
    resolver: zodResolver(resolver),
  })

  const onSubmit = async (data: z.infer<typeof resolver>) => {
    await createProject(data, {
      onSuccess: (project) => {
        setDefaultProject(project.slug, project.id)
        changeDefaultProject(project.slug)
      },
    })
    handleClose()
  }

  return (
    <Modal.Root open={visible} onOpenChange={handleClose}>
      <Modal.Portal>
        <Modal.Overlay onClick={handleClose} />
        <Modal.Content>
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="flex flex-col gap-8">
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <Modal.Title className="text-start font-semibold text-[#1C2024] text-base">
                    {t.title}
                  </Modal.Title>
                  <button onClick={handleClose} type="button">
                    <IconPhosphor.X width={24} height={24} className="text-[#989EA4]" />
                  </button>
                </div>
                <Modal.Description className="text-start text-[#80838D] text-sm">
                  {t.description}
                </Modal.Description>
              </div>
              <Input.AdornmentWrapper
                leftAdornment={
                  <Input.Adornment className="border-none bg-transparent py-3">
                    <Icons.Folder2 width={20} height={20} fill="#60646C" />
                  </Input.Adornment>
                }
                className={cn('cm-input-password w-full')}
              >
                <Input.Field
                  placeholder={t.placeholder}
                  className="text-[#1C2024] placeholder:text-[#DEE0E2]"
                  {...register('projectName')}
                />
              </Input.AdornmentWrapper>

              <div className="flex w-full justify-end gap-4 text-[#1F2123] text-sm">
                <Button className="min-w-[152px] bg-[#0000000A] shadow-none" onClick={handleClose}>
                  {t.cancel}
                </Button>
                <Button
                  className="min-w-[152px]"
                  type="submit"
                  isLoading={isPending}
                  disabled={!watch('projectName')}
                >
                  {t.create}
                </Button>
              </div>
            </div>
          </form>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
})
