import type { Meta, StoryObj } from '@storybook/react'
import { Button } from '../../button'
import { Icons } from '../../icons'
import { Modal } from '..'

const meta: Meta = {
  title: 'Components/Modal',
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
}

export const Assembled: StoryObj<typeof Modal> = {
  render: () => (
    <Modal.Root>
      <Modal.Trigger asChild>
        <button type="button">Trigger</button>
      </Modal.Trigger>
      <Modal.Portal>
        <Modal.Overlay />
        <Modal.Content className="gap-8">
          <div>
            <Icons.CheckCircleOutline />
          </div>
          <Modal.Title>Tem certeza que deseja ativar este funil?</Modal.Title>
          <Modal.Description>Você poderá desativá-lo quando quiser.</Modal.Description>
          <div className="mt-8 flex justify-between gap-4">
            <Modal.Cancel>
              <Button className="w-full min-w-[160px]" size="large" variant="outlined">
                Cancelar
              </Button>
            </Modal.Cancel>
            <Modal.Action>
              <Button size="large" className="w-full min-w-[160px]">
                Ativar
              </Button>
            </Modal.Action>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  ),
}

export default meta
