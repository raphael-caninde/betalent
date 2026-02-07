import type { GetClientActivities2xxDataItem } from '@clickmax/admin-sdk'
import { cn } from '@/shared/lib/classnames'
import { formatDate } from '@/shared/lib/formatters'
import { MailReceive, Page, Tag } from '@/shared/ui/icons'

interface Props {
  activity: GetClientActivities2xxDataItem
}

function TimelineItem({ activity }: Props) {
  const dateFormatted = formatDate(activity.date)

  const renderIcon = () => {
    switch (activity.type) {
      case 'Contato criado':
      case 'Tag aplicada':
        return <Tag />
      case 'Página':
        return <Page />
      case 'Mensagem':
        return <MailReceive />
      default:
        return <p>N/A</p>
    }
  }

  return (
    <div className="flex gap-4 py-3">
      <div className="flex min-w-32 flex-col">
        <b className="text-sm">{dateFormatted.ago}</b>
        <p className="text-gray-500 text-xs">{dateFormatted.date}</p>
      </div>
      <div className="flex flex-col items-center">
        <div
          className={cn(
            'flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-black-base',
          )}
        >
          {renderIcon()}
        </div>
        <div className="my-1 w-0.5 flex-grow bg-gray-200" />
      </div>
      <div className="flex-1">
        <div className="rounded-2xl bg-white p-4 shadow-md">
          <div className="flex items-center">
            <span className="font-medium text-sm">{activity.type}</span>
          </div>
          <div className="mt-1 text-gray-500 text-xs">{activity.info}</div>
        </div>
      </div>
    </div>
  )
}

export default TimelineItem
