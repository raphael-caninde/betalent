import React from 'react'

import { Typography } from '@/components/atoms'
import { cn } from '@/utils/classnames'
import { ColorScheme, Sizes } from '@/constants'

export default function Alert ({ title, description, colorScheme, icon }) {
  function getIcon (className) {
    if (icon) {
      return React.cloneElement(icon, { className: cn(icon.props.className, className), ...icon.props })
    }
  }

  const className = {
    [ColorScheme.ORANGE]: {
      cardBackground: 'bg-orange-100/80',
      icon: getIcon('stroke-orange-400'),
    },
    [ColorScheme.BLUE]: {
      cardBackground: 'bg-indigo-100/60',
      icon: getIcon('stroke-indigo-600')
    },
    [ColorScheme.DARK_BLUE]: {
      cardBackground: 'bg-indigo-200/60',
      icon: getIcon('stroke-indigo-600')
    },
    [ColorScheme.GREEN]: {
      cardBackground: 'bg-green-100',
      icon: getIcon('stroke-green-500')
    }
  }

  const currentVariant = className[colorScheme]

  return (
    <div className={cn('w-full rounded-md p-5', currentVariant.cardBackground)}>
      <div className="flex">
        <div className="flex-shrink-0">
          {currentVariant.icon}
        </div>
        <div className="ml-3">
          <Typography.Subtitle size={Sizes.SM}>{title}</Typography.Subtitle>
          <Typography.Body size={Sizes.SM} className="font-medium">{description}</Typography.Body>
        </div>
      </div>
    </div>
  )
}
