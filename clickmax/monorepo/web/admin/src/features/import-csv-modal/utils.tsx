import { z } from 'zod'

export const AllowedOffersPlans = [
  '0',
  'ODF0BED35',
  'OA44064CA',
  'O1BC734A6',
  'OE5B9E39C',
  'O4B639613',
  'ODBDC8B82',
  'O84CAD075',
  'O25CFB700',
  'OABB67F0D',
  'OD44ECEEF',
  'O87EDAD0E',
  'OC45A386B',
  'O794EB148',
  'O7E237551',
  'O7A706C46',
  'O7CC3F223',
  'O8BD6A24E',
  'O95A05716',
  'OD7FCC11B',
  'OD0910502',
  'OF1CC9212',
  'OEC7CEFB2',
  'O7BAE363A',
  'OBE8D04D5',
  'O338E8437',
  'O7D1DA85F',
  'O8260EE65',
  'OF6A1560B',
  'O07FBEAD7',
  'OE3793DFC',
  'urb14jn3',
  'b7j7al1b',
  'enbtil5a',
  'FF184886IV',
  'EGQ84884Y4',
  'CPP84887PH',
  '9CM84891NS',
  'O3C068163',
  '815457D3',
  '7CF59FF1',
  'UVF843593C',
  'ZC9866269C',
  'O4ECF8AF9',
  'OEE9B20D1',
  '21M84892NM',
  'BJK86831YC',
  'W1486832GU',
  'DX885885MP',
  'KRV848890B',
  'FTD8489093',
  'K8L86830EL',
  'O1BC734A6',
  'O505675CE',
  'OF5B713BD',
] as const

export const CreateUserAndPlanSchema = z.object({
  Nome: z.string().min(1),
  Email: z.string().email(),
  'Codigo Oferta': z.enum(AllowedOffersPlans),
})

export function readCsvFile(file: File): Promise<Record<string, string>[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = (event) => {
      try {
        const csvText = event.target?.result as string
        const rows = csvText.split('\n')
        const headers = rows?.[0]?.split(',').map((header) => header.trim())

        const jsonData = rows?.slice(1).map((row) => {
          const values = row.split(',').map((value) => value.trim())
          const rowData: Record<string, string> = {}

          headers?.forEach((header, index) => {
            rowData[header] = values[index] || ''
          })

          return rowData
        })

        resolve(jsonData)
      } catch (error) {
        reject(error)
      }
    }

    reader.onerror = () => reject(reader.error)
    reader.readAsText(file)
  })
}

export function downloadCsvFile(data: Record<string, string>[], filename: string) {
  const headers = Object.keys(data?.[0] || {})
  const csvContent = [headers, ...data.map((item) => Object.values(item))]
    .map((row) => row.join(','))
    .join('\n')

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  const url = URL.createObjectURL(blob)
  link.setAttribute('href', url)
  link.setAttribute('download', `${filename}.csv`)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
