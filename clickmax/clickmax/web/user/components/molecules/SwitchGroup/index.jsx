'use client'

import { Switch, Typography } from '../../atoms'

export default function SwitchGroup ({ id, onChange, enabled, label }) {
  return (
  <div className="w-full flex items-center justify-between gap-2">
    <Typography.Body className="text-[#374151]">
      {label}
    </Typography.Body>
    <Switch
      data-cy={id}
      enabled={enabled}
      onChange={onChange}
    />
  </div>
  )
}
