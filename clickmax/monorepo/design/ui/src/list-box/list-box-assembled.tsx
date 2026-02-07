import { Box } from '../box'
import { Skeleton } from '../skeleton'
import { ListBoxList } from './list-box-list'
import { ListBoxRoot } from './list-box-root'

interface ListBoxAssembledProps {
  title: string
  items: React.JSX.Element[]
  emptyText: string
  loading?: boolean
}

export function ListBoxAssembled({
  title,
  loading,
  ...props
}: ListBoxAssembledProps): React.JSX.Element {
  return loading ? (
    <Skeleton />
  ) : (
    <ListBoxRoot>
      <Box.Title className="px-2">{title}</Box.Title>
      <ListBoxList {...props} />
    </ListBoxRoot>
  )
}
