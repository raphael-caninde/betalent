import type { JSX } from 'react'
import { Icons } from '../icons'

export function Spinner(): JSX.Element {
  return (
    <div data-cm-component="spinner">
      <Icons.Spinner className={'cm-spinner'} />
      <span className="sr-only">Loading...</span>
    </div>
  )
}
