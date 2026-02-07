import { Button, Input, Label, SectionBox } from '@clickmax/ui'
import { zodResolver } from '@hookform/resolvers/zod'
import * as IconPhosphor from '@phosphor-icons/react'
import { createFileRoute } from '@tanstack/react-router'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { useSnapshot } from 'valtio'
import AvatarComponent from '@/components/atoms/avatar'
import FileDrop from '@/components/molecules/file-drop'
import { temisRepository } from '@/repository/temis-repository'
import ProjectSchema from '@/schemas/project'
import { useSignedUrlMutation } from '@/services/products/use-products-mutation'
import {
  useEditProjectMutation,
  useSignedIconUrlMutation,
} from '@/services/projects/use-projects-mutations'
import { queryClient } from '@/shared/api/query-client'
import { appToast } from '@/shared/ui/toast'
import { currentProjectStore } from '@/store/ducks/project'
import { openDeleteProjectModal } from '@/store/modals/open-modals'

export const Route = createFileRoute(
  '/_auth/$org/settings/projects/_$projectSlug-layout/$projectSlug/',
)({
  component: RouteComponent,
})

function RouteComponent() {
  const { t: translations } = useTranslation()
  const t = translations('Projects.Body', { returnObjects: true })

  const { slug: projectSlug } = useSnapshot(currentProjectStore)
  const { data: dataProjects } = temisRepository.useGetProjectFilters()
  const { data: show } = temisRepository.useGetProject(projectSlug)

  const { mutateAsync: editProject } = useEditProjectMutation()
  const { mutateAsync: getSignedIconUrl } = useSignedIconUrlMutation()
  const { mutateAsync: getSignedUrl } = useSignedUrlMutation()

  const handleChangeFile = async (files: File[]) => {
    const file = files[0]

    if (!file) return

    await getSignedIconUrl(
      { projectSlug, mimetype: file.type },
      {
        onSuccess(res) {
          void getSignedUrl(
            {
              signedUrl: res.signedUrl,
              payload: {
                method: 'PUT',
                body: file,
              },
            },
            {
              onSuccess: () => {
                void queryClient.invalidateQueries({ queryKey: ['show-project', projectSlug] })

                appToast.success({
                  title: t.ToastUpload.title,
                  description: t.ToastUpload.description,
                })
              },
            },
          )
        },
      },
    )
  }

  const {
    handleSubmit,
    register,
    formState: { errors },
    reset,
  } = useForm({
    resolver: zodResolver(ProjectSchema.edit),
    mode: 'all',
    defaultValues: {
      name: show?.name,
    },
  })

  const onSubmit = handleSubmit(async (data) => {
    await editProject(
      { name: data.name || 'N/A', projectSlug },
      {
        onSuccess: () => {
          appToast.success({
            title: t.Toast.title,
            description: t.Toast.description,
          })
        },
      },
    )
  })

  useEffect(() => {
    if (show?.name) {
      reset({
        name: show?.name,
      })
    }
  }, [show?.name, reset])

  return (
    <form
      onSubmit={onSubmit}
      className="flex h-auto max-h-fit w-full flex-col items-end gap-6 rounded-lg bg-[#EFF1F2] p-4"
    >
      <SectionBox.Assembled title={t.titleData} subtitle={t.descriptionData}>
        <div className="flex w-full flex-col gap-4">
          <Label htmlFor="name">{t.projectNameData}</Label>
          <Input.Field
            placeholder={t.projectNamePlaceholderData}
            {...register('name')}
            error={'name' in errors}
          />
        </div>
      </SectionBox.Assembled>
      <SectionBox.Assembled title={t.titleImage} subtitle={t.descriptionImage}>
        <div className="flex w-full flex-col items-center justify-center gap-4">
          <AvatarComponent
            src={`${show?.imageIconUrl}?${Date.now()}` || ''}
            fallback={show?.name?.[0] ?? 'P'}
            fallbackClassName="h-[40px] w-[40px]"
            delayMs={600}
          />
          <FileDrop
            fileDropConfig={{
              onDrop: (files) => {
                void handleChangeFile(files)
              },
            }}
          >
            <div className="flex w-full justify-center gap-2 rounded-full px-6 py-4 shadow-box-shadow">
              <IconPhosphor.Upload stroke="#7A8696" width={16} height={16} />
              <p className="font-medium text-neutral-900 text-sm">{t.upload}</p>
            </div>
          </FileDrop>
        </div>
      </SectionBox.Assembled>
      <div className="flex w-full items-center justify-between">
        <Button
          type="button"
          colorScheme="red"
          className="min-w-[144px]"
          onClick={() => {
            if (show?.name) {
              void openDeleteProjectModal(show.name, projectSlug)
            }
          }}
          disabled={!show?.name || dataProjects?.length === 1}
        >
          {t.delete}
        </Button>
        <Button size="large">{t.save}</Button>
      </div>
    </form>
  )
}
