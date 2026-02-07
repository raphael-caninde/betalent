import type {
  PermissionsParams,
  PermissionsResponse,
  UpdatePermissions
} from '../../models/planogram/permissions-models'
import useHTTP from '../index'

export function PermissionsService(isWebjasper: boolean) {
  const { GET, PATCH } = useHTTP(isWebjasper)

  return {
    getAllGroupPermissions: async (params: PermissionsParams) => {
      const { companyId, groupId } = params

      const url = isWebjasper
        ? `/company/${companyId}/group/${groupId}/permission`
        : `/group/${groupId}/permission`

      const { data } = await GET<{ data: PermissionsResponse }>(url, {})

      const dataFormatted = {
        groupId: data.data.group_id,
        screensByModule: data.data.screens_by_module
      }

      return dataFormatted
    },
    getAllPermissions: async () => {
      const url = `/permission-screen`
      const { data } = await GET<{ data: Record<string, Array<string>> }>(url, {})
      return data
    },
    updateGroupPermissions: async (params: UpdatePermissions) => {
      const { companyId, groupId: group_id, screens } = params

      const url = isWebjasper
        ? `/company/${companyId}/group/${group_id}/permission`
        : `/group/${group_id}/permission`
      const { data } = await PATCH(url, { group_id, screens })

      return data
    }
  }
}
