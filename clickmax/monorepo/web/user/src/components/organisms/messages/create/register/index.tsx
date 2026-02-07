import { Button, Icons as IconsUi, Input, Label, SectionBox, Select } from '@clickmax/ui'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from '@tanstack/react-router'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { z } from 'zod'
import useRouterHook from '@/hook/use-router'
import { hermesRepository } from '@/repository/hermes-repository'
import { queryClient } from '@/shared/api/query-client'
import { cn } from '@/shared/lib/classnames'
import { appToast } from '@/shared/ui/toast'

const resolver = z.object({
  domainId: z.string().min(1, 'domainRequired'),
  fromEmail: z.string().min(1, 'fromEmailRequired'),
  name: z.string().min(1, 'nameRequired').max(255, 'nameTooLong'),
  replyToEmail: z.string().optional(),
})

type SignatureSchema = z.infer<typeof resolver>

export default function Editor() {
  const navigate = useNavigate()
  const { orgSlug } = useRouterHook()
  const { t: translations } = useTranslation()
  const { createSenderSignature, useListPostmarkDomains } = hermesRepository
  const domains = useListPostmarkDomains({ postmarkVerified: true })

  const t = translations('SettingsEmail.CreateEmail', { returnObjects: true })

  const {
    handleSubmit,
    formState: { errors },
    register,
    setValue,
  } = useForm<SignatureSchema>({
    resolver: zodResolver(resolver),
    mode: 'all',
  })

  const onSubmit = handleSubmit(async (data: SignatureSchema) => {
    try {
      await createSenderSignature(data)
      queryClient.invalidateQueries({ queryKey: ['get-list-domains'] })
      appToast.success({
        title: t.Toast.title,
        description: t.Toast.description,
      })

      navigate({ to: `/${orgSlug}/creator/messages/create/email/settings` })
    } catch (error: any) {
      appToast.error({
        title: 'Erro',
        description: error.message,
      })
    }
  })

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-8">
      <SectionBox.Assembled title={t.sectionTitle} subtitle={t.sectionDescription}>
        <div className="mt-4 mb-10 flex flex-col gap-4">
          <Label className="-tracking-[0.07px] font-medium text-sm leading-[120%]">
            {t.labelSelect}
          </Label>
          <p className="text-gray-500 text-sm leading-[150%]">{t.subtitleSelect}</p>
          <Select.Root
            items={
              domains.data?.data.map((list) => ({ id: list.id, value: list.domainName })) || []
            }
            onSelectedItemChange={({ selectedItem }) => {
              if (!selectedItem) {
                return
              }
              setValue('domainId', selectedItem.id as string)
              setValue('fromEmail', `exemplo@${selectedItem.value}`)
              setValue('replyToEmail', `reply@${selectedItem.value}`)
              setValue('name', selectedItem.value)
            }}
          >
            <div className="relative w-full">
              <Select.Button
                className={cn(
                  'items-center rounded-xl border border-gray-400 bg-white px-6 py-[11px]',
                  domains.data?.data.length === 0 && 'cursor-not-allowed hover:border-gray-400',
                )}
                placeholder={t.placeholderSelect}
                hasError={'domainId' in errors}
              >
                {({ selectedItem, items, isOpen, placeholder }) => (
                  <>
                    <div className="flex w-full items-center gap-2 truncate">
                      <p className="cm-select-text-button">
                        {selectedItem ? selectedItem.value : placeholder}
                      </p>
                    </div>
                    {isOpen && items.length > 0 ? <IconsUi.UpArrow /> : <IconsUi.ArrowDown />}
                  </>
                )}
              </Select.Button>
              <Select.List
                className={cn(
                  'absolute mt-[8px] max-h-[232px] rounded-lg border border-gray-400 bg-white p-0 transition-all',
                  domains.data?.data.length === 0 && 'hidden',
                )}
              >
                {({ highlightedIndex, getItemProps, items }) =>
                  items.map((item, index) => {
                    return (
                      <li
                        className="cm-select-item truncate px-4 py-6"
                        value={item.value}
                        key={item.id}
                        data-state={highlightedIndex === index ? 'selected' : 'unselected'}
                        {...getItemProps({
                          item: { id: item.id, value: item.value },
                          index,
                        })}
                      >
                        {item.value}
                      </li>
                    )
                  })
                }
              </Select.List>
            </div>
          </Select.Root>
        </div>
        <div className="mb-10 flex flex-col gap-4">
          <Label className="-tracking-[0.07px] font-medium text-sm leading-[120%]">
            {t.label1}
          </Label>
          <p className="text-gray-500 text-sm leading-[150%]">{t.subtitle1}</p>
          <Input.Field
            {...register('fromEmail')}
            // onChange={e => setValue('fromEmail', e.target.value)}
            id="fromEmail"
            placeholder={t.placeholder}
            error={'fromEmail' in errors}
          />
        </div>
        <div className="mb-10 flex flex-col gap-4">
          <Label className="-tracking-[0.07px] font-medium text-sm leading-[120%]">
            {t.label3}
          </Label>
          <p className="text-gray-500 text-sm leading-[150%]">{t.subtitle3}</p>
          <Input.Field
            {...register('name')}
            id="name"
            placeholder={t.placeholder3}
            error={'name' in errors}
          />
        </div>
        <div className="mb-10 flex flex-col gap-4">
          <Label className="-tracking-[0.07px] font-medium text-sm leading-[120%]">
            {t.label2}
          </Label>
          <p className="text-gray-500 text-sm leading-[150%]">{t.subtitle2}</p>
          <Input.Field
            {...register('replyToEmail')}
            id="replyToEmail"
            placeholder={t.placeholder2}
          />
        </div>
      </SectionBox.Assembled>
      <div className="mt-8 flex w-full justify-end gap-2 border-none">
        <Button
          variant="outlined"
          className="min-w-[166px] hover:shadow-hover-input"
          onClick={() => navigate({ to: `/${orgSlug}/creator/messages/create/email/settings` })}
        >
          {t.cancel}
        </Button>

        <Button type="submit" className="min-w-[288px]">
          {t.save}
        </Button>
      </div>
    </form>
  )
}
