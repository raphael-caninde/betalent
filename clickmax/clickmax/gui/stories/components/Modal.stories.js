import { Label, Input, Button } from '@clickmax/user/components/atoms'
import { Modal } from '@clickmax/user/components/molecules'
import { useState } from 'react'

export default {
  title: 'Components/Molecules/Modal',
  component: Modal,
}

export const Default = {
  render: () => {
    const [open, setOpen] = useState(true)
    return (
      <Modal open={open} onOpenChange={setOpen}>
        <Modal.Body className="sm:max-w-2xl">
          <Modal.Close />
          <Modal.Title>Conectar a um domínio externo</Modal.Title>
          <Modal.Subtitle>Apenas domínios externos hospedados pela Cloudflare podem ser conectados ao ClickMax.</Modal.Subtitle>
          <Modal.Content className="mt-8">
              <Label htmlFor="domain">Insira o domínio (com subdomínio)</Label>
              <Input className="mt-1" placeholder="www.diegocassol.com.br" id="domain"></Input>
          </Modal.Content>
          <Modal.Footer>
            <Button className='btn btn-primary'>Confirmar</Button>
            <Button className="btn btn-gray">Cancelar</Button>
          </Modal.Footer>
        </Modal.Body>
      </Modal>
    )
  }
}
