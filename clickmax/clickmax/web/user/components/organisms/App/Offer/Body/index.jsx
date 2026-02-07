'use client'

import { useEffect, useState } from 'react'

import CheckoutForm from '../CheckoutForm'
import { globalActions } from '@/store'
import Content from '../Content'
import Return from '../Return'

export default function Body () {
  const [status, setStatus] = useState('checkout')

  useEffect(() => {
    const queryString = window.location.search
    const urlParams = new URLSearchParams(queryString)
    const sessionIdParam = urlParams.get('session_id')

    async function fetch () {
      if (sessionIdParam) {
        const result = await globalActions.seller.getStatusCheckout(sessionIdParam)
        setStatus(result.status || 'checkout')
      }
    }

    fetch()
  }, [])

  return (
    <div className="flex w-full h-auto md:h-screen">
      <Content />
      {['open', 'checkout'].includes(status) && <CheckoutForm />}
      {status === 'complete' && <Return />}
    </div>
  )
}
