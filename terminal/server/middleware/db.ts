import { useDb } from '../utils/use-db'

export default defineEventHandler(async (event) => {
  const db = useDb()
  event.context.db = db
})
