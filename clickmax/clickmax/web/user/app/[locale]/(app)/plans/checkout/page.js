import { Checkout } from '@/components/organisms/App'

export default function CheckoutPage () {
  return (
    <div className='content-container bg-[#F8F9FA] px-6'>
      <Checkout.Header />
      <Checkout.Body />
    </div>
  )
}
