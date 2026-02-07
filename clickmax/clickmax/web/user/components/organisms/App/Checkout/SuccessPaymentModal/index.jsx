'use client'

import { Modal } from '@/components/molecules'
import { Modals } from '@/constants'
import { modalActions } from '@/store/ducks/modal'
import { useSnapshot } from 'valtio'
import { Button, Icons } from '@/components/atoms'
import { globalStore } from '@/store'
import Link from 'next/link'

export default function SuccessPaymentModal () {
  const {
    modal: { id },
  } = useSnapshot(globalStore)

  const handleClose = async () => {
    const link = document.querySelector('#link-redirect')
    if (link) {
      link.click()
      modalActions.close()
    }
  }

  return (
    <Modal open={id === Modals.SUCCESS_PAYMENT} onOpenChange={handleClose}>
      <Modal.Body className='sm:max-w-[400px] p-8 rounded-[16px]'>
        <div className='w-full flex justify-center pb-8'>
          <Icons.CheckCircle
            width={40}
            height={40}
            className='stroke-white fill-primary-ultra cursor-default'
          />
        </div>
        <Modal.Title className='text-heading text-center max-w-[219px] m-auto text-xl font-semibold'>
          Tudo certo com a sua compra!
        </Modal.Title>
        <Link
          id='link-redirect'
          prefetch={false}
          href='/profile/payments'
          className='w-0 h-0'
        >
        </Link>
        <Button
          onClick={handleClose}
          className='w-full btn-primary bg-primary-ultra max-w-[160px] m-auto mt-16 rounded-3xl font-manrope font-semibold'
        >
          Acessar
        </Button>
      </Modal.Body>
    </Modal>
  )
}
