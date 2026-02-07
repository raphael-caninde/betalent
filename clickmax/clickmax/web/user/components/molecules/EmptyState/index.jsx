import React from 'react'

import { Typography } from '@/components/atoms'
import { cn } from '@/utils/classnames'

export default function EmptyState ({ icon, title, subtitle, action, secondary }) {
  const clonedIcon = React.cloneElement(icon, {
    className: cn('stroke-heading', icon.props.className)
  })

  const clonedAction = React.cloneElement(action, {
    className: cn('btn-icons btn-primary', action.props.className)
  })

  const clonedSecondary = secondary
    ? React.cloneElement(secondary, {
      className: cn('btn-outlined', secondary.props.className)
    })
    : <></>

  return (
    <div className='flex flex-col items-center'>
      {clonedIcon}
      <Typography.Title className="mt-7 mb-2">{title}</Typography.Title>
      <Typography.Body>{subtitle}</Typography.Body>
      <div className='flex justify-between mt-6 gap-6'>
        {clonedAction}
        {clonedSecondary}
      </div>
    </div>
  )
}
