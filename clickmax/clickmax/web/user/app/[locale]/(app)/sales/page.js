import { Sales } from '@/components/organisms/App'

export const metadata = {
  title: 'Sales'
}

export default function SalesPage () {
  return (
    <div className='content-container'>
      <Sales.Header />
      <Sales.Products.Body />
    </div>
  )
}
