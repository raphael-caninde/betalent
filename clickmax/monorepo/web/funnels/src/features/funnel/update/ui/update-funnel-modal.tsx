import { Button, Input, Modal } from '@clickmax/ui'
import NiceModal, { useModal } from '@ebay/nice-modal-react'
import { zodResolver } from '@hookform/resolvers/zod'
import type { ParseKeys } from 'i18next'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import type { z } from 'zod'
import { useListDomainsQuery } from '@/entities/domain/model/use-list-domain-query'
import { DomainSelect } from '@/entities/domain/ui/domain-select'
import { useFunnelQuery } from '@/entities/funnel/model/use-funnel-query'
import { FormSection } from '@/shared/ui/form-section'
import { CloseModal } from '@/shared/ui/icons'
import { InputClassStyle } from '@/shared/ui/input'
import { InputGroup } from '@/shared/ui/input-group'
import { Label } from '@/shared/ui/label'
import { Switch } from '@/shared/ui/switch'
import { TextArea } from '@/shared/ui/text-area'
import { appToast } from '@/shared/ui/toast'
import { updateFunnelSchema } from '../model/update-funnel-schema.js'
import { useUpdateFunnelMutation } from '../model/use-update-funnel-mutation.js'

type Form = z.infer<typeof updateFunnelSchema>

export const UpdateFunnelModal = NiceModal.create(() => {
  const { visible, remove } = useModal()
  const { t } = useTranslation()
  const { data: funnel } = useFunnelQuery()
  const { data: domains } = useListDomainsQuery({
    projectSlug: funnel!.projectSlug,
  })
  const { mutateAsync: updateFunnel, isPending } = useUpdateFunnelMutation()
  const {
    register,
    setValue,
    watch,
    handleSubmit,
    formState: { errors },
  } = useForm<Form>({
    resolver: zodResolver(updateFunnelSchema),
    values: {
      ...funnel!,
      originalSlug: funnel?.path,
      originalDomainId: funnel?.domainId,
    },
  })
  const translations = t('updateFunnel', { returnObjects: true })
  const commonTranslations = t('common', { returnObjects: true })
  const active = watch('active')
  const domainId = watch('domainId')
  const onSubmit = handleSubmit(async (data) => {
    const { path } = await updateFunnel({
      ...funnel!,
      ...data,
      publishTemplate: funnel!.template,
    })
    remove()

    if (data.path !== funnel?.path) {
      const searchParams = new URLSearchParams(window.location.search)
      searchParams.set('funnelPath', path)
      const newUrl = `${window.location.pathname}?${searchParams.toString()}`
      window.history.pushState({}, '', newUrl)
      window.location.reload()
    }
    appToast.success({ title: translations.success })
  })
  return (
    <Modal.Root open={visible} onOpenChange={() => remove()}>
      <Modal.Portal>
        <Modal.Overlay onClick={remove} />
        <Modal.Content className="h-[80vh] w-full overflow-y-auto rounded-3xl border border-[rgba(255,255,255,0.48)] bg-gradient-to-b from-[#FAFAFA] to-[#FFFFFF] px-[10px] py-6 sm:h-auto sm:w-full sm:max-w-[640px] sm:px-8 sm:py-10">
          <div className="flex w-full justify-end sm:ml-0">
            <button type="button" onClick={() => remove()}>
              <CloseModal className="text-neutral-base" />
            </button>
          </div>

          <Modal.Title className="text-left font-bold font-inter text-2xl text-neutral-ultra-dark sm:text-[32px]">
            {translations.title}
          </Modal.Title>

          <hr className="mt-4 h-[1px] w-full bg-neutral-alpha sm:mt-6" />

          <form className="w-full" onSubmit={(e) => void onSubmit(e)}>
            <div className="flex w-full flex-col gap-6">
              <FormSection title={translations.dataSection.title} className="mt-4">
                <InputGroup>
                  <Label>{translations.dataSection.name}</Label>
                  <Input.Field
                    {...register('name')}
                    size="small"
                    className={InputClassStyle()}
                    textError={t((errors.name?.message || '$empty') as ParseKeys)}
                  />
                </InputGroup>

                <InputGroup>
                  <Label optional>{translations.dataSection.description}</Label>
                  <TextArea
                    {...register('description')}
                    className={InputClassStyle(['h-[101px]'])}
                  />
                </InputGroup>

                <div className="flex flex-col flex-wrap gap-4 sm:flex-row sm:gap-6">
                  <InputGroup className="flex-1">
                    <Label>{translations.urlSection.domain}</Label>
                    <DomainSelect
                      domains={domains || []}
                      onChange={(id) => setValue('domainId', `${id}`)}
                      selected={domainId}
                      hasError={!!errors.domainId}
                    />
                  </InputGroup>

                  <InputGroup className="flex-1">
                    <Label>{translations.urlSection.url}</Label>
                    <Input.AdornmentWrapper
                      textError={t((errors.path?.message || '$empty') as ParseKeys)}
                      className={InputClassStyle('p-0')}
                      leftAdornment={
                        <Input.Adornment className="!border-r-[1px] !px-[17px] border-soft border-solid bg-gradient-to-b from-[#FAFAFA] to-[#FFFFFF] py-[10px] text-[#989EA4]">
                          <span className="xl: truncate" title={funnel?.domainName}>
                            /
                          </span>
                        </Input.Adornment>
                      }
                    >
                      <Input.Field size="small" {...register('path')} className="p-2 px-4" />
                    </Input.AdornmentWrapper>
                  </InputGroup>
                </div>
              </FormSection>

              <div className="flex flex-col justify-between gap-2 rounded-lg border border-neutral-alpha bg-[#fefefe] p-4 sm:flex-row sm:items-center">
                <p className="font-inter font-semibold text-[#565C61] text-sm">
                  {translations.statusSection.title}
                </p>
                <div className="flex items-center justify-end gap-2">
                  <label htmlFor="funnel-status" className="font-medium text-black-base text-sm">
                    {active
                      ? translations.statusSection.active
                      : translations.statusSection.inactive}
                  </label>
                  <Switch
                    id="funnel-status"
                    checked={active}
                    onChange={(checked) => setValue('active', checked)}
                  />
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-4 sm:flex-row sm:gap-6">
              <Button
                type="button"
                className="w-full py-[11px] text-sm leading-[16.8px] sm:w-auto"
                variant="outlined"
                onClick={remove}
              >
                {commonTranslations.cancel}
              </Button>
              <Button
                type="submit"
                className="w-full py-[11px] text-sm leading-[16.8px] sm:w-auto"
                isLoading={isPending}
              >
                {commonTranslations.save}
              </Button>
            </div>
          </form>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
})
