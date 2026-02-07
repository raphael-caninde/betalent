import { test, expect, vi } from 'vitest'
import * as emailNew from '../email/new.js'

test('should email new be called', async() => {
  const emailSpy = vi.spyOn(emailNew, 'default')

  await emailNew.default({ data: { email: 123 } })

  expect(emailSpy).toHaveBeenCalledWith({ data: { email: 123 } })
})
