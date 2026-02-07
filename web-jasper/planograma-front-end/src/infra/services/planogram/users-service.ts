import { metaFromJson } from '@/core/model/models/meta'

import {
  type CreateUserBody,
  type GetUsersParams,
  type UpdateUserBody,
  type UpdateUserPasswordBody,
  type UpdateUsersStatusParams,
  userFromJson,
  userTotalFromJson
} from '../../models/planogram/users-models'
import useHTTP from '..'

export function UsersService(isWebjasper: boolean) {
  const { GET, PATCH, POST, DELETE } = useHTTP(isWebjasper)

  return {
    GET: async (params: GetUsersParams) => {
      const { companyId, ...rest } = params

      const url = isWebjasper ? `/company/${companyId}/users` : `/user`

      const { data } = await GET<{
        data: Record<string, any>[]
        meta: Record<string, any>
      }>(url, { ...rest })

      const users = data.data.map((user) => userFromJson(user))
      const meta = metaFromJson(data.meta)
      return { data: users, meta }
    },
    ACTIVE: async (params: UpdateUsersStatusParams) => {
      const { companyId, userId } = params

      const url = isWebjasper
        ? `company/${companyId}/users/${userId}/active`
        : `/user/${userId}/active`

      const data = await PATCH(url, isWebjasper)

      return data
    },
    DEACTIVE: async (params: UpdateUsersStatusParams) => {
      const { companyId, userId } = params

      const url = isWebjasper
        ? `company/${companyId}/users/${userId}/inactive`
        : `/user/${userId}/inactive`

      const data = await PATCH(url, isWebjasper)

      return data
    },
    DELETE: async (params: UpdateUsersStatusParams) => {
      const { companyId, userId } = params

      const url = isWebjasper ? `company/${companyId}/users/${userId}` : `/user/${userId}`

      return await DELETE(url)
    },
    UPDATE: async (body: UpdateUserBody) => {
      const {
        companyId,
        id,
        storeIds: store_ids,
        email,
        name,
        isStockoutEmail: is_stockout_email,
        groupId
      } = body

      const url = isWebjasper ? `company/${companyId}/users/${id}` : `/user/${id}`

      await PATCH(url, {
        store_ids,
        group_id: Number(groupId),
        is_stockout_email,
        name,
        email
      })

      return 'User updated'
    },
    CREATE: async (body: CreateUserBody) => {
      const {
        email,
        groupId,
        isStockoutEmail: is_stockout_email,
        storeIds: store_ids,
        name,
        companyId
      } = body

      const url = isWebjasper ? `/company/${companyId}/users` : `/user`

      const response = await POST(url, {
        store_ids,
        group_id: Number(groupId),
        is_stockout_email,
        name,
        email
      })

      return response.data
    },
    UPDATE_PASSWORD: async (body: UpdateUserPasswordBody) => {
      const { password, userId } = body

      const url = `users/${userId}/password`

      await PATCH(url, { password })
      return 'User updated'
    },
    QUANTITY: async () => {
      const url = `/user-quantity-permitted`
      const { data } = await GET<{ data: any }>(url, {})
      const usersTotal = userTotalFromJson(data)
      return { data: usersTotal }
    }
  }
}
