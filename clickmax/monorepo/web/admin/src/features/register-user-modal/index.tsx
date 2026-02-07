import type { CreateUserBody } from '@clickmax/admin-sdk'
import { Button, Icons, InputField, Label, Modal, Select } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import type { z } from 'zod'
import { useCreateUserMutation } from '@/entities/projects/model/use-create-user-mutation'
import UserSchema from '@/schemas/user'
import { useSheet } from '@/shared/lib/hooks/use-sheet'
import { appToast } from '@/shared/ui/toast'

type UserFormData = z.infer<typeof UserSchema.create>

export const RegisterUserModal = NiceModal.create(() => {
  const { visible, close } = useSheet()

  const [selectedPlanLabel, setSelectedPlanLabel] = useState<string | null>()

  const { mutateAsync, isPending } = useCreateUserMutation()

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<UserFormData>({
    resolver: zodResolver(UserSchema.create),
    mode: 'all',
  })

  function formatPhone(value: string) {
    return value
      .replace(/\D/g, '')
      .slice(0, 13)
      .replace(/^(\d{2})(\d)/, '+$1 ($2')
      .replace(/^(\+\d{2})\s?\((\d{2})(\d)/, '$1 ($2) $3')
      .replace(/(\d{5})(\d{4})$/, '$1-$2')
  }

  function formatCPF(value: string) {
    return value
      .replace(/\D/g, '')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})\.(\d{3})(\d)/, '$1.$2.$3')
      .replace(/(\d{3})\.(\d{3})\.(\d{3})(\d)/, '$1.$2.$3-$4')
      .slice(0, 14)
  }

  const onSubmit = handleSubmit(async (data) => {
    const formattedData = {
      ...data,
      phone: data.phone?.replace(/\D/g, ''),
      cpf: data.cpf?.replace(/\D/g, ''),
    } as CreateUserBody

    await mutateAsync(formattedData, {
      onSuccess: () => {
        appToast.success({
          title: 'Sucesso!',
          description: `Usuário ${data.firstName} ${data.lastName} criado com sucesso.`,
        })
        reset()
        setSelectedPlanLabel(null)
        close()
      },
    })
  })

  const plans = useMemo(
    () => [
      { value: '0', label: 'LEGACY' },
      { value: 'ODF0BED35', label: 'ODF0BED35 - TEAMS 6 MESES' },
      { value: 'OA44064CA', label: 'OA44064CA - TEAMS 6 MESES' },
      { value: 'O1BC734A6', label: 'O1BC734A6 - Clickmax Freemium' },
      { value: 'OE5B9E39C', label: 'OE5B9E39C - Clickmax Freemium' },
      { value: 'O90E0F037', label: 'O90E0F037 - Personal 45 dias' },
      { value: 'OF9FE1A5D', label: 'OF9FE1A5D - Personal 45 dias' },
      { value: 'O7308D757', label: 'O7308D757 - Personal 45 dias' },
      { value: 'O96ABC5E8', label: 'O96ABC5E8 - Personal 45 dias' },
      { value: 'OA67EF651', label: 'OA67EF651 - Personal 30 dias' },
      { value: 'OD34A45D4', label: 'OD34A45D4 - Personal 30 dias' },
      { value: 'O8510E252', label: 'O8510E252 - Personal 30 dias' },
      { value: 'O83E54E1A', label: 'O83E54E1A - Personal 30 dias' },
      { value: 'OFC170FCC', label: 'OFC170FCC - Personal 30 dias' },
      { value: 'O8A171159', label: 'O8A171159 - Personal 30 dias' },
      { value: 'O18DBDE25', label: 'O18DBDE25 - Personal 30 dias' },
      { value: 'OA88C0EB1', label: 'OA88C0EB1 - Personal 30 dias' },
      { value: 'OFBCFEF2E', label: 'OFBCFEF2E - Personal 30 dias' },
      { value: 'O7D6E11B0', label: 'O7D6E11B0 - Personal 30 dias' },
      { value: 'OD06C8E07', label: 'OD06C8E07 - Personal 30 dias' },
      { value: 'O35198B3B', label: 'O35198B3B - Personal 15 dias' },
      { value: 'O311E6C3B', label: 'O311E6C3B - Personal 15 dias' },
      { value: 'O1F523120', label: 'O1F523120 - Personal 15 dias' },
      { value: 'O858254D3', label: 'O858254D3 - Personal' },
      { value: 'O8C3B7D94', label: 'O8C3B7D94 - Personal' },
      { value: 'O9C7BCA17', label: 'O9C7BCA17 - Personal' },
      { value: 'O8AA2458D', label: 'O8AA2458D - Personal' },
      { value: 'O3E53348A', label: 'O3E53348A - Personal' },
      { value: 'O149C3CAC', label: 'O149C3CAC - Personal' },
      { value: 'O82D9AF0E', label: 'O82D9AF0E - Personal Semestral' },
      { value: 'O1B01DF83', label: 'O1B01DF83 - Personal Anual' },
    ],
    [],
  )

  return (
    <Modal.Root open={visible} onOpenChange={close}>
      <Modal.Portal>
        <Modal.Overlay onClick={() => close()} />
        <Modal.Content className="flex min-w-[400px] max-w-md items-start gap-8 bg-white px-8 pt-8 pb-8">
          <form
            onSubmit={onSubmit}
            autoComplete="off"
            className="flex w-full max-w-md flex-col gap-5"
          >
            <div className="flex flex-col gap-1">
              <Label htmlFor="firstName">
                Nome <span className="text-red-500">*</span>
              </Label>
              <InputField
                id="firstName"
                type="text"
                placeholder="Thiago"
                {...register('firstName')}
                error={!!errors?.firstName}
              />
            </div>

            <div className="flex flex-col gap-1">
              <Label htmlFor="lastName">
                Sobrenome <span className="text-red-500">*</span>
              </Label>
              <InputField
                id="lastName"
                type="text"
                placeholder="Finch"
                {...register('lastName')}
                error={!!errors?.lastName}
              />
            </div>

            <div className="flex flex-col gap-1">
              <Label htmlFor="email">
                Email <span className="text-red-500">*</span>
              </Label>
              <InputField
                id="email"
                type="text"
                placeholder="thiago@finch.com"
                {...register('email')}
                error={!!errors?.email}
              />
            </div>

            <div className="flex flex-col gap-1">
              <Label htmlFor="phone">Telefone</Label>
              <InputField
                id="phone"
                type="tel"
                placeholder="+99 (99) 99999-9999"
                value={watch('phone') || ''}
                onChange={(e) => {
                  const formattedPhone = formatPhone(e.target.value)
                  setValue('phone', formattedPhone)
                }}
                error={!!errors?.phone}
              />
            </div>

            <div className="flex flex-col gap-1">
              <Label htmlFor="cpf">CPF</Label>
              <InputField
                id="cpf"
                type="text"
                placeholder="123.456.789-00"
                value={watch('cpf') || ''}
                onChange={(e) => {
                  const formattedCPF = formatCPF(e.target.value)
                  setValue('cpf', formattedCPF)
                }}
                error={!!errors?.cpf}
              />
            </div>

            <div className="flex flex-col gap-1">
              <Label htmlFor="plan">Plano</Label>
              <Select.Root
                onSelectedItemChange={({ selectedItem }) => {
                  if (!selectedItem) return
                  setValue('plan', String(selectedItem.id))
                  setSelectedPlanLabel(selectedItem.value)
                }}
                selectedItem={{
                  id: watch('plan') ?? '',
                  value: selectedPlanLabel ?? 'Selecione um plano',
                }}
                items={
                  plans?.map((plan) => ({
                    id: plan.value,
                    value: plan.label,
                  })) || []
                }
              >
                <div className="relative">
                  <Select.Button
                    className={`items-center rounded-full bg-white px-6 py-[11px] ${errors.plan ? 'border-red-500' : 'border-gray-400'}`}
                  >
                    {({ selectedItem, isOpen, placeholder }) => (
                      <>
                        <div className="flex w-full items-center gap-2 truncate">
                          <p className="cm-select-text-button">
                            {selectedItem
                              ? selectedItem.value
                              : placeholder || 'Selecione um plano'}
                          </p>
                        </div>
                        {isOpen ? <Icons.UpArrow /> : <Icons.ArrowDown />}
                      </>
                    )}
                  </Select.Button>
                  <Select.List className="rounded-lg border-gray-400 border-t bg-white">
                    {({ highlightedIndex, getItemProps, items }) =>
                      items.map((item, index) => (
                        <li
                          className="cm-select-item truncate py-2 pr-4 pl-5"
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
                      ))
                    }
                  </Select.List>
                </div>
              </Select.Root>
            </div>

            <Button type="submit" className="min-w-full" isLoading={isPending} disabled={isPending}>
              {isPending ? 'Enviando...' : 'Enviar'}
            </Button>
          </form>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
})
