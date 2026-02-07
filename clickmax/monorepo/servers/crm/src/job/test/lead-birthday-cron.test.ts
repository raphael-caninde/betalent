import { describe, expect, test, vi } from 'vitest'
import { createTestFastifyInstance } from '../../util/tests/fastify.js'
import { handlers } from '../plugin.js'

describe('lead-birthday-cron', () => {
  test('It correctly schedules the cron job and runs the handler function', async () => {
    vi.useFakeTimers()

    await createTestFastifyInstance()

    const handlerSpy = vi.spyOn(handlers[1], 'jobHandler')

    vi.setSystemTime(new Date('2023-01-01T03:00:00.000Z')) // 03:00 pois estamos usando timezone America/Sao_Paulo

    const oneDayInMilliseconds = 86_400_000

    vi.advanceTimersByTime(oneDayInMilliseconds)

    expect(handlerSpy).toHaveBeenCalledOnce()

    // Resetando os timers após o teste
    vi.useRealTimers()
  })
})
