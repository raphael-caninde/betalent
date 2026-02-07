import { tv } from 'tailwind-variants'

const folder = tv({
  base: 'flex w-full items-center gap-2 px-3 py-2 text-xs font-extrabold text-gray-900 [&_svg]:fill-gray-900 [&_svg]:stroke-gray-900',
  variants: {
    active: {
      true: 'text-primary-600 [&_svg]:fill-primary-600 [&_svg]:stroke-primary-600 ',
    },
  },
})

interface IntegrationFolderItemProps {
  name: string
  active: boolean
  icon: JSX.Element
  onClick: () => void
}

export function IntegrationFolderItem({ name, active, icon, onClick }: IntegrationFolderItemProps) {
  return (
    <li>
      <button className={folder({ active })} onClick={onClick}>
        {icon} {name}
      </button>
    </li>
  )
}
