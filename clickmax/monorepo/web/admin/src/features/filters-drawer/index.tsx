import { Button, Input } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { forwardRef, useEffect, useState } from 'react'
import DatePicker from 'react-datepicker'
import 'react-datepicker/dist/react-datepicker.css'
import { parse } from 'date-fns'
import { useModeration } from '@/entities/workflow/moderation-workflow'
import { cn } from '@/shared/lib/classnames'
import { useSheet } from '@/shared/lib/hooks/use-sheet'

import Checkbox from '@/shared/ui/checkbox'
import { ChevronDown, Search } from '@/shared/ui/icons'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/shared/ui/sheet'
import Slider from './slider'

export const ClientsFilterDrawer = NiceModal.create(() => {
  const { visible, close } = useSheet()
  const {
    actions,
    snapshot: { clients, clientsFilters },
  } = useModeration()

  const [isLeadsChecked, setIsLeadsChecked] = useState(false)
  const [contactRange, setContactRange] = useState<[number, number]>([
    0,
    clients?.meta.countItens || 1,
  ])
  const [isDomainChecked, setIsDomainChecked] = useState(false)
  const [isSalesChecked, setIsSalesChecked] = useState(false)
  const [revenueRange, setRevenueRange] = useState<[number, number]>([0, 10000])
  const [isPagesChecked, setIsPagesChecked] = useState(false)
  const [isMessagesChecked, setIsMessagesChecked] = useState(false)
  const [contactEngagementRange, setContactEngagementRange] = useState<[number, number]>([0, 100])
  const [subscribersDate, setSubscribersDate] = useState<Date | null>(null)
  const [accessedDate, setAccessedDate] = useState<Date | null>(null)

  const [isOpenSubscribers, setIsOpenSubscribers] = useState(false)
  const [isOpenAccessed, setIsOpenAccessed] = useState(false)

  function parseDateFromStore(dateStr?: string): Date | null {
    if (!dateStr) return null

    const parsed = parse(dateStr, 'yyyy-MM-dd', new Date())

    return Number.isNaN(parsed.getTime()) ? null : parsed
  }

  const initializeStateFromStore = () => {
    setIsLeadsChecked(!!clientsFilters.capturesLeads)
    setContactRange([
      clientsFilters.minContacts ?? 0,
      clientsFilters.maxContacts ?? (clients?.meta.countItens || 1),
    ])
    setIsDomainChecked(!!clientsFilters.hasOwnDomain)
    setIsSalesChecked(!!clientsFilters.makesSales)
    setRevenueRange([clientsFilters.minRevenue ?? 0, clientsFilters.maxRevenue ?? 10000])
    setIsPagesChecked(!!clientsFilters.createsPages)
    setIsMessagesChecked(!!clientsFilters.sendsMessages)
    setContactEngagementRange([
      clientsFilters.minEngagement ?? 0,
      clientsFilters.maxEngagement ?? 100,
    ])
    setSubscribersDate(parseDateFromStore(clientsFilters.subscribersSince))
    setAccessedDate(parseDateFromStore(clientsFilters.accessedAfter))
  }

  const CustomDatePicker = forwardRef<
    HTMLButtonElement,
    { value: string; onClick: () => void; isOpen: boolean }
  >(({ value, onClick, isOpen }, ref) => (
    <button
      type="button"
      className="flex w-full min-w-[170px] max-w-[170px] items-center justify-between gap-6 rounded-3xl border border-gray-400 px-6 py-[10px]"
      onClick={onClick}
      ref={ref}
    >
      {value ? (
        <p className="text-black-base text-sm leading-[150%]">{value}</p>
      ) : (
        <div className="flex gap-5">
          <p className="pl-[18px] text-black-base text-sm leading-[150%]">/</p>
          <p className="text-black-base text-sm leading-[150%]">/</p>
        </div>
      )}
      <ChevronDown className={cn('transition-all duration-300', { 'rotate-180': isOpen })} />
    </button>
  ))

  CustomDatePicker.displayName = 'CustomDatePicker'

  const handleSliderChange =
    (setter: React.Dispatch<React.SetStateAction<[number, number]>>) => (value: number[]) => {
      setter([value[0], value[1]] as [number, number])
    }

  const applyFilters = () => {
    actions.updateClientsFilters({
      makesSales: isSalesChecked,
      capturesLeads: isLeadsChecked,
      hasOwnDomain: isDomainChecked,
      createsPages: isPagesChecked,
      sendsMessages: isMessagesChecked,
      minRevenue: revenueRange[0],
      maxRevenue: revenueRange[1],
      minContacts: isLeadsChecked ? contactRange[0] : undefined,
      maxContacts: isLeadsChecked ? contactRange[1] : undefined,
      minEngagement: isMessagesChecked ? contactEngagementRange[0] : undefined,
      maxEngagement: isMessagesChecked ? contactEngagementRange[1] : undefined,
      subscribersSince: subscribersDate?.toISOString().split('T')[0],
      accessedAfter: accessedDate?.toISOString().split('T')[0],
    })
    close()
  }

  const cleanFilters = () => {
    actions.resetClientFilters()
    close()
  }

  useEffect(() => {
    if (visible) {
      initializeStateFromStore()
    }
  }, [visible])

  return (
    <Sheet open={visible} onOpenChange={close}>
      <SheetContent className="w-[500px] gap-2 overflow-auto rounded-none p-10" side="right">
        <div className="flex w-full flex-col gap-10">
          <SheetHeader>
            <SheetTitle className="flex gap-2">
              <span className="font-medium text-black-base text-xl">Filtrar Clientes</span>
              <span className="rounded-lg border stroke-gray-100 px-2 font-normal text-black-base text-sm">
                {clients?.meta.countItens} resultados
              </span>
            </SheetTitle>
          </SheetHeader>

          <div className="flex w-full flex-col gap-6">
            <div className="hidden max-h-[40px] min-w-[387px] gap-4 rounded-full border border-gray-200 px-[14px] py-[10px]">
              <Input.Field
                className="rounded-l-none p-0 shadow-none ring-0"
                placeholder="Buscar Filtro"
              />
              <Input.Adornment className="rounded-r-none rounded-l-[32px] border-none bg-white p-0">
                <Search width={20} height={20} className="stroke-black-base" />
              </Input.Adornment>
            </div>

            <p className="mb-2 font-semibold">Faturamento</p>
            <Slider
              className="mb-8 w-full"
              defaultValue={revenueRange}
              handleValueChange={handleSliderChange(setRevenueRange)}
              initialStep={100}
              maxValue={10000}
              value={revenueRange}
            />

            <Checkbox
              label="Mensagens"
              id="messages"
              checked={isMessagesChecked}
              onCheckedChange={(value) =>
                setIsMessagesChecked(value === 'indeterminate' ? false : value)
              }
            />

            <p className="mb-2">Engajamento de contatos</p>
            <Slider
              className="mb-8 w-full"
              defaultValue={contactEngagementRange}
              handleValueChange={handleSliderChange(setContactEngagementRange)}
              initialStep={1}
              maxValue={100}
              value={contactEngagementRange}
              disabled={!isMessagesChecked}
            />

            <div className="flex w-full justify-between">
              <div className="relative mb-6">
                <p className="mb-2 font-semibold">Assinantes desde</p>
                <DatePicker
                  onCalendarOpen={() => setIsOpenSubscribers(true)}
                  onCalendarClose={() => setIsOpenSubscribers(false)}
                  popperClassName="!left-0"
                  dateFormat="dd/MM/yyyy"
                  customInput={
                    <CustomDatePicker
                      isOpen={isOpenSubscribers}
                      value={subscribersDate ? subscribersDate.toLocaleDateString('pt-BR') : ''}
                      onClick={() => {}}
                    />
                  }
                  selected={subscribersDate}
                  onChange={(date) => {
                    setSubscribersDate(date)
                  }}
                />
              </div>

              <div className="relative mb-6">
                <p className="mb-2 font-semibold">Acessou após</p>
                <DatePicker
                  onCalendarOpen={() => setIsOpenAccessed(true)}
                  onCalendarClose={() => setIsOpenAccessed(false)}
                  popperClassName="!left-0"
                  dateFormat="dd/MM/yyyy"
                  customInput={
                    <CustomDatePicker
                      isOpen={isOpenAccessed}
                      value={accessedDate ? accessedDate.toLocaleDateString('pt-BR') : ''}
                      onClick={() => {}}
                    />
                  }
                  selected={accessedDate}
                  onChange={(date) => {
                    setAccessedDate(date)
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center gap-3">
          <Button type="button" className="mt-auto w-full min-w-[248px]" onClick={applyFilters}>
            Aplicar filtros
          </Button>
          <Button
            type="button"
            variant="outlined"
            className="mt-auto w-full min-w-[248px] bg-transparent"
            onClick={cleanFilters}
          >
            Limpar filtros
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  )
})
