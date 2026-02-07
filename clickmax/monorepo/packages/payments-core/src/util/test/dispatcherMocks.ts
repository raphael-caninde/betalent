import { randomUUID } from 'node:crypto'

export function mockDispatcherLog(mock: Array<unknown>) {
  return async (event: any, payload: any, options: any) => {
    mock.push([event, payload, options])
    return { id: randomUUID(), createdAt: new Date() }
  }
}
