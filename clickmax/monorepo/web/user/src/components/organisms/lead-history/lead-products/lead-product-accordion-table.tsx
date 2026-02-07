import type { GetLeadPaymentsById2xxDataProductsItemTransactionsItem } from '@clickmax/crm-sdk'
import { format } from 'date-fns'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import DropdownPortal from '@/components/atoms/dropdown-portal'
import StatusBadgeProduct, {
  type statusColorsProduct,
} from '@/components/atoms/status-badge-product'
import RadioGroup from '@/components/molecules/radio-group'
import TablePrimitive from '@/components/molecules/table'
import { formatCurrency } from '@/utils/format-currency'
import { getPaymentIcon } from '@/utils/get-payment-method-icon'

type LeadProductAccordionTableProps = {
  transactions?: GetLeadPaymentsById2xxDataProductsItemTransactionsItem[]
}

type OrderType = 'ASC' | 'DESC'

type RowValueType = {
  item: JSX.Element
  value: number | string
}[][]

export const LeadProductAccordionTable = ({ transactions }: LeadProductAccordionTableProps) => {
  const { t: translations } = useTranslation()
  const t = translations('LeadHistory.Product.Accordion.table', {
    returnObjects: true,
  })
  const tMethods = translations('Sales.Products.Body.methods', { returnObjects: true })

  const [orderIndex, setOrderIndex] = useState<OrderType>('DESC')

  function handleClearValue() {
    return undefined
  }

  function handleFilter() {
    return undefined
  }

  const rows =
    transactions?.map((transaction, index, array) => {
      return [
        {
          item: (
            <p className="font-inter font-normal text-neutral-900 text-sm">
              {array.length - index}
            </p>
          ),
          value: array.length - index,
          className: 'max-w-[62px] min-w-[62px] border-[#EFF1F2] sm:sticky sm:left-0',
        },
        {
          item: (
            <p className="truncate font-inter font-normal text-[#03A0F0] text-sm underline">
              {transaction.shortenCode}
            </p>
          ),
          value: transaction.shortenCode,
          className:
            'w-full min-w-[160px] border-r-2 sm:sticky sm:left-[62px] sm:mr-[2px] sm:rounded-r-[4px]',
        },
        {
          item: (
            <p className="truncate font-inter font-normal text-neutral-900 text-sm">
              {transaction.offerName}
            </p>
          ),
          value: transaction.offerName,
          className: 'max-w-[280px] min-w-[280px] sm:rounded-l-[4px] pl-8',
        },
        {
          item: (
            <div className="flex flex-col">
              <p className="font-inter font-normal text-neutral-900 text-sm">
                {format(transaction.createdAt, 'dd/MM/yyyy')}
              </p>
              <p className="font-inter font-normal text-[#989EA4] text-xs">
                {format(transaction.createdAt, 'HH:mm:ss')}
              </p>
            </div>
          ),
          value: transaction.createdAt,
          className: 'max-w-[184px] min-w-[184px]',
        },
        {
          item: (
            <p className="font-inter font-normal text-neutral-900 text-sm">
              {formatCurrency((transaction.value || 0) / 100)}
            </p>
          ),
          value: transaction.value,
          className: 'max-w-[184px] min-w-[184px]',
        },
        // FIXME: Commission está hardcoded como value * 0.1!!!
        // {
        //   item: (
        //     <p className="font-inter font-normal text-[#78BB00] text-sm">
        //       {formatCurrency((transaction.commission || 0) / 100)}
        //     </p>
        //   ),
        //   value: transaction.commission,
        //   className: 'max-w-[220px] min-w-[220px]',
        // },
        {
          item: (
            // TODO: Colocar tooltip como o resto dos lugares
            <div className="flex items-center gap-2">
              <p className="mx-auto">{getPaymentIcon(transaction.type, 24)}</p>
              <p className="inline-block">
                {tMethods[transaction.type as keyof typeof tMethods] as string}
              </p>
            </div>
          ),
          value: transaction.type,
          className: 'max-w-[184px] min-w-[184px]',
        },
        {
          item: (
            <StatusBadgeProduct status={transaction.status as keyof typeof statusColorsProduct} />
          ),
          value: transaction.status,
          className: 'max-w-[184px] min-w-[184px]',
        },
      ]
    }) || []

  const nameOrderList = [
    {
      id: 'ASC',
      title: t.filter.asc,
    },
    {
      id: 'DESC',
      title: t.filter.desc,
    },
  ]

  const filterByNameOptions = [
    {
      component: (
        <>
          <RadioGroup
            optionClass="mb-0 gap-2 cursor-pointer p-2"
            itemsClass="items-center justify-center"
            textClass="!text-sm !text-subtitle"
            itens={nameOrderList}
            value={orderIndex}
            onChange={(order) => {
              setOrderIndex(order as OrderType)
            }}
            className="w-full"
          />
        </>
      ),
    },
  ]

  const columns = [
    {
      column: (
        <DropdownPortal
          options={filterByNameOptions}
          closeFunction={() => {}}
          clearButtonFunction={() => {
            handleClearValue()
          }}
          confirmButtonFunction={() => {
            handleFilter()
          }}
          buttonClass="flex max-w-max gap-2 min-w-[136px]"
        >
          <div className="flex cursor-pointer">#</div>
        </DropdownPortal>
      ),
      className: 'max-w-[62px] min-w-[62px] border-[#EFF1F2] sm:sticky sm:left-0',
    },
    {
      column: <div className="flex cursor-pointer">{t.header.code}</div>,
      className:
        'w-full min-w-[160px] border-r-2 sm:sticky sm:left-[62px] sm:mr-[2px] sm:rounded-r-[4px]',
    },
    {
      column: <p className="text-center">{t.header.offer}</p>,
      className: 'max-w-[280px] min-w-[280px] sm:rounded-l-[4px] pl-8',
    },
    {
      column: <p className="text-center">{t.header.createAt}</p>,
      className: 'max-w-[184px] min-w-[184px]',
    },
    {
      column: <p className="text-center">{t.header.value}</p>,
      className: 'max-w-[184px] min-w-[184px]',
    },
    // {
    //   column: <p className="text-center">{t.header.comission}</p>,
    //   className: 'max-w-[220px] min-w-[220px]',
    // },
    {
      column: <p className="text-center">{t.header.method}</p>,
      className: 'max-w-[184px] min-w-[184px]',
    },
    {
      column: <p className="text-center">{t.header.status}</p>,
      className: 'max-w-[184px] min-w-[184px]',
    },
  ]

  const sortTransactions = (item: RowValueType, order = 'ASC') => {
    return item?.sort((a, b) => {
      const valueA = Number(a[0]?.value)
      const valueB = Number(b[0]?.value)

      return order === 'ASC' ? valueA - valueB : valueB - valueA
    })
  }

  const rowsFiltered = sortTransactions(rows, orderIndex) || []

  return <TablePrimitive columns={columns} rows={rowsFiltered} />
}
