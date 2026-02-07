import type { Meta, StoryObj } from '@storybook/react'
import { Dropdown } from '..'

const meta: Meta = {
  title: 'Components/Dropdown',
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
}

export const Assembled: StoryObj<typeof Dropdown> = {
  render: () => (
    <Dropdown.Root>
      <Dropdown.Trigger>
        <button type="button" className="h-[42px] w-[42px] rounded-[50px]">
          <img
            src="https://placehold.co/42x42/purple/white.png"
            alt="profile-img"
            className="h-[42px] w-[42px] rounded-[50px]"
          />
        </button>
      </Dropdown.Trigger>
      <Dropdown.Portal>
        <Dropdown.Content sideOffset={8} align={'end'} alignOffset={-24}>
          <Dropdown.Label>
            <div className="flex max-h-[42px] gap-x-4">
              <img
                src="https://placehold.co/42x42/purple/white.png"
                alt="profile-img"
                className="h-[42px] w-[42px] rounded-[50px]"
              />
              <div className="flex flex-col justify-between">
                <p className="-tracking-[0.32px] overflow-ellipsis font-semibold text-base text-black-base leading-[120%]">
                  Daniela Ramos
                </p>
                <p className="font-medium text-gray-500 text-sm leading-[120%]">
                  daniela@gmail.com
                </p>
              </div>
            </div>
          </Dropdown.Label>
          <Dropdown.Separator />
          <Dropdown.Item>
            <p className="text-black-base text-sm">Minha conta</p>
          </Dropdown.Item>
          <Dropdown.Item>
            <p className="text-black-base text-sm">Plano e pagamento</p>
          </Dropdown.Item>
          <Dropdown.Separator />
          <Dropdown.Item>
            <p className="text-black-base text-sm">Opine sobre a Clickmax</p>
          </Dropdown.Item>
          <Dropdown.Separator />
          <Dropdown.Item>
            <p className="text-black-base text-sm">Sair da plataforma</p>
          </Dropdown.Item>
        </Dropdown.Content>
      </Dropdown.Portal>
    </Dropdown.Root>
  ),
}

export default meta
