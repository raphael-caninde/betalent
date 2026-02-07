import { createSerializer } from '@emotion/jest'
import { expect } from 'vitest'

import '@testing-library/jest-dom'

import('dayjs/locale/pt-br')

// eslint-disable-next-line @typescript-eslint/no-explicit-any
expect.addSnapshotSerializer(createSerializer() as any)
