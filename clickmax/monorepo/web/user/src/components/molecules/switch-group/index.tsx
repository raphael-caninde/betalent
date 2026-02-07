import Switch from '@/components/atoms/switch'
import Typography from '@/components/atoms/typography'

interface SwitchGroupProps {
  id?: string
  label: string
  enabled: boolean
  onChange: (active: boolean) => void
}

export default function SwitchGroup({ id, onChange, enabled, label }: SwitchGroupProps) {
  return (
    <div className="flex w-full items-center justify-between gap-2">
      <Typography.Body className="text-[#374151]">{label}</Typography.Body>
      <Switch data-cy={id} enabled={enabled} onChange={onChange} />
    </div>
  )
}
