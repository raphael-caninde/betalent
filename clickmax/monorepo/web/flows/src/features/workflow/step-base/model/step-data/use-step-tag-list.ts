import { useMemo } from 'react'
import { useGetTagListQuery } from '@/entities/tag/model/use-get-tag-query'
import { useImportFlowEntities } from '@/entities/workflow/model/import-workflow'

export function useStepTagList() {
  const entities = useImportFlowEntities()
  const { data, ...query } = useGetTagListQuery()

  const combinedData = useMemo(() => {
    const mapTags = data?.map(({ id, name, color }) => ({ id, name, color })) ?? []

    return entities.reduce((arr, tag) => {
      if (!arr?.find((t) => t.id === tag.id)) arr.push({ ...tag, color: '#000000' })

      return arr
    }, mapTags)
  }, [data, entities])

  return { ...query, data: combinedData }
}
