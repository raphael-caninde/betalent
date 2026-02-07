import { useProjectRows } from '@/components/molecules/project-rows'
import { useProjectsQuery } from '@/services/projects/use-projects-query'
import { Loading } from './loading'
import Table from './table'

export default function Body() {
  const { data: projects, isPending } = useProjectsQuery()
  const rows = useProjectRows(projects)

  if (isPending) {
    return <Loading />
  }

  return <Table rows={rows} />
}
