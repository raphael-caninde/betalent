import type { GetClientActivities2xxDataItem } from '@clickmax/admin-sdk'
import TimelineItem from './item'

interface Props {
  data: GetClientActivities2xxDataItem[]
}

function Timeline({ data }: Props) {
  return (
    <div className="space-y-1">
      {data.map((activity, index) => (
        <TimelineItem key={index} activity={activity} />
      ))}
    </div>
  )
}

export default Timeline
