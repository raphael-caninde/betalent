import { Button, Input, InputAdornmentWrapper } from '@clickmax/ui'
import { pageTypes } from '@clickmax/ui-config'
import type { ParseKeys } from 'i18next'
import type { BaseSyntheticEvent } from 'react'
import type { UseFormSetValue } from 'react-hook-form'
import { type Control, Controller } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import slugify from 'slugify'
import { cn } from '@/shared/lib/classnames'
import { handleCopyPageLink } from '@/shared/lib/page-handler'
import { CopyPasteV2, NetworkBrowser } from '@/shared/ui/icons'
import { InputClassStyle } from '@/shared/ui/input'
import { InputGroup } from '@/shared/ui/input-group'
import { Label } from '@/shared/ui/label'
import { SelectV2 } from '@/shared/ui/select-v2'
import { TextArea } from '@/shared/ui/text-area'
import type { Page } from '../model/page-contracts.js'

type Form = {
  name: string
  slug: string
  domainId: string
  type: string
  description?: string | null | undefined
  originalSlug?: string | undefined
  originalDomainId?: string | null | undefined
}

interface TemplateFormProps {
  formId: string
  control: Control<Form, any>
  setValue: UseFormSetValue<Form>
  onSubmit: (e?: BaseSyntheticEvent<object, any, any> | undefined) => Promise<void>
  onBack: () => void
  close: () => void
  domainSelect: React.JSX.Element
  template: Page | undefined | null
  isLoading: boolean
  submitText: string
}

export function TemplateForm({
  formId,
  control,
  template,
  domainSelect,
  onSubmit,
  setValue,
  close,
  isLoading,
  submitText,
}: TemplateFormProps) {
  const { t } = useTranslation()
  const translations = t('templateForm', { returnObjects: true })
  const templateSelectorTranslations = t('templateSelector', {
    returnObjects: true,
  })

  const isBlank = !template

  return (
    <div
      className={cn('flex max-h-[calc(100%-152px)] w-full flex-col', isBlank && 'overflow-auto')}
    >
      <div className="mt-6 flex w-full">
        <div className="flex w-full gap-6">
          {template && 'imageUrl' in template ? (
            template.imageUrl ? (
              <img
                src={template.imageUrl}
                alt={template.name || 'Imagem da Página'}
                className="h-[540px] w-full overflow-hidden rounded-lg object-cover"
              />
            ) : (
              <div className="block h-[540px] w-full rounded-lg border-[#0000001f] border-dashed bg-gray-100" />
            )
          ) : (
            <div className="flex h-[540px] w-full flex-col items-center justify-center gap-4 rounded-lg border border-[#0000001f] border-dashed">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#00000005]">
                <NetworkBrowser className="text-neutral-base" />
              </div>

              <h3 className="font-inter font-semibold text-[18px] text-neutral-base leading-[140%]">
                {templateSelectorTranslations.card.blankTitle}
              </h3>
            </div>
          )}

          <form
            id={formId}
            onSubmit={(e) => void onSubmit(e)}
            className={cn('flex w-full max-w-[452px] flex-col items-start justify-between')}
          >
            <div className="mb-8 flex w-full flex-col gap-3">
              <InputGroup>
                <Label>{translations.name}</Label>
                <Controller
                  control={control}
                  name="name"
                  render={({ field: { onBlur, onChange, value }, fieldState: { error } }) => (
                    <Input.Field
                      onBlur={onBlur}
                      onChange={(e) => {
                        onChange(e)
                        setValue('slug', slugify(e.target.value, { lower: true }), {
                          shouldValidate: true,
                        })
                      }}
                      value={value}
                      placeholder={translations.namePlaceholder}
                      textError={t((error?.message || '$empty') as ParseKeys)}
                      className={InputClassStyle('h-11')}
                      size="small"
                    />
                  )}
                />
              </InputGroup>

              <InputGroup>
                <Label optional>{translations.description}</Label>

                <Controller
                  control={control}
                  name="description"
                  render={({ field: { onBlur, onChange, value } }) => (
                    <TextArea
                      onBlur={onBlur}
                      onChange={onChange}
                      value={value || undefined}
                      placeholder={translations.descriptionPlaceholder}
                      className={InputClassStyle(['h-[101px]'])}
                    />
                  )}
                />
              </InputGroup>

              {isBlank && (
                <Controller
                  control={control}
                  name="type"
                  render={({ fieldState: { error }, field: { value } }) => (
                    <InputGroup>
                      <Label>{translations.type}</Label>
                      <SelectV2
                        items={Object.values(pageTypes).map((pageType) => ({
                          id: pageType,
                          value: pageType,
                        }))}
                        selectedId={value}
                        placeholder={translations.typePlaceholder}
                        onChange={({ id }) => setValue('type', `${id}`)}
                        hasError={!!error?.message}
                      />
                    </InputGroup>
                  )}
                />
              )}

              <InputGroup className="w-full">
                <Label>{translations.domain}</Label>
                {domainSelect}
              </InputGroup>

              <InputGroup className="w-full">
                <Label>{translations.slugLabel}</Label>

                <Controller
                  control={control}
                  name="slug"
                  render={({ field: { onBlur, onChange, value }, fieldState: { error } }) => (
                    <InputAdornmentWrapper
                      className={InputClassStyle('p-0')}
                      leftAdornment={
                        <Input.Adornment className="!border-r-[1px] !px-[17px] border-soft border-solid bg-gradient-to-b from-[#FAFAFA] to-[#FFFFFF] py-[10px] text-[#989EA4]">
                          <span className="xl: truncate">/</span>
                        </Input.Adornment>
                      }
                      textError={t((error?.message || '$empty') as ParseKeys)}
                    >
                      <Input.Field
                        onBlur={onBlur}
                        onChange={(e) => {
                          onChange(e)
                          setValue('slug', slugify(e.target.value, { lower: true }))
                        }}
                        value={value}
                        placeholder={translations.slugPlaceholder}
                        size="small"
                        className="p-2 px-4 shadow-none"
                      />
                    </InputAdornmentWrapper>
                  )}
                />
              </InputGroup>

              {!isBlank && (
                <div className="flex h-[72px] w-full items-center justify-between gap-4 rounded-lg border border-[#0000000a] px-4 py-2.5">
                  <span className="font-inter font-normal text-[#00AEFF] text-sm leading-[150%]">
                    https://{template && 'url' in template && template?.url}
                  </span>

                  <CopyPasteV2
                    width={24}
                    height={24}
                    className="min-h-[24px] min-w-[24px] cursor-pointer stroke-neutral-base"
                    onClick={() => {
                      handleCopyPageLink(
                        `https://${template && 'url' in template && template?.url}`,
                        t('common.copyLink.success'),
                        t('common.copyLink.error'),
                      )
                    }}
                  />
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-4 self-stretch px-[10px]">
              <Button
                onClick={close}
                className="flex h-10 min-w-[152px] items-center justify-center border-none bg-[#0000000a] py-[6px]"
                variant="outlined"
                style={{ boxShadow: 'none' }}
              >
                {t('common.cancel')}
              </Button>

              <Button
                size="small"
                type="submit"
                form={formId}
                isLoading={isLoading}
                disabled={isLoading}
                className="flex h-10 min-w-[152px] items-center justify-center py-[6px]"
              >
                {submitText}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
