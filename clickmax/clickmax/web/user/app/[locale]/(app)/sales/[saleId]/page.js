import { SaleDetails } from '@/components/organisms/App'

export const metadata = {
  title: 'Sale Details',
}

export default function SaleDetailsPage () {
  return (
    <div className='content-container'>
      <SaleDetails.Header />
      <SaleDetails.Body />
    </div>
  )
}
