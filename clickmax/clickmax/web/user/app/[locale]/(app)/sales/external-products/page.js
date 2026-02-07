import { Sales } from '@/components/organisms/App'

export const metadata = {
  title: 'Sales External'
}

export default function SalesPage () {
  return (
    <div className='content-container'>
      <Sales.Header />
      <Sales.ExtermalProducts.Body />
    </div>
  )
}
