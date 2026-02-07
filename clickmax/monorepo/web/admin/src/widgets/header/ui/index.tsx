import { Dropdown, Header as HeaderUI, Icons } from '@clickmax/ui'
import type { ReactNode } from 'react'

interface HeaderProps {
  navigation?: ReactNode
  title: string
  subtitle?: string
  description?: string
  loading?: boolean
  buttonChildren?: ReactNode
  actions?: ReactNode
}

function Options() {
  return (
    <Dropdown.Root>
      <Dropdown.Trigger>
        <button type="button" className="h-[42px] w-[42px] rounded-[50px]">
          <Icons.Dashboard />
        </button>
      </Dropdown.Trigger>
      <Dropdown.Portal>
        <Dropdown.Content
          sideOffset={2}
          align={'center'}
          className="z-30 min-w-[80px] gap-6 rounded-lg px-6 py-2"
        >
          <Dropdown.Item className="cursor-pointer py-2 hover:font-semibold">
            <a href={import.meta.env.VITE_USER_BASE_URL}>
              <p className="text-black-base text-sm">Sair</p>
            </a>
          </Dropdown.Item>
        </Dropdown.Content>
      </Dropdown.Portal>
    </Dropdown.Root>
  )
}

const Header: React.FC<HeaderProps> = ({
  navigation,
  title,
  subtitle = '',
  description = '',
  loading,
  buttonChildren,
}) => {
  return (
    <div>
      <HeaderUI.Assembled
        navigation={navigation}
        buttonGroup={buttonChildren}
        loading={loading}
        title={title}
        subtitle={subtitle}
        description={description}
        actions={<Options />}
      />
    </div>
  )
}

export default Header
