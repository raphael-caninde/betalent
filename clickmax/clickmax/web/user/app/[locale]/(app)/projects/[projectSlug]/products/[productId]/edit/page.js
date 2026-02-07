import { EditProduct } from '@/components/organisms/App'

export default function ProductsPage () {
  return (
    <div className='content-container'>
      <EditProduct.Header />
      <div className='content-body'>
        <EditProduct.Body />
      </div>
    </div>
  )
}
