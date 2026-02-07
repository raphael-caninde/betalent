import type { GetProducts2xxDataItem } from '@clickmax/admin-sdk'
import { Button } from '@clickmax/ui'
import { useModerationProduct } from './moderation-provider'

interface ProductProps {
  id: string
  product: string
  status: string
  productList: GetProducts2xxDataItem[]
}

interface ButtonOpenModerationDrawerProps {
  product: ProductProps
}

export const ButtonOpenModerationDrawer = ({ product }: ButtonOpenModerationDrawerProps) => {
  const { openDrawerModerationProduct } = useModerationProduct()

  return (
    <Button
      onClick={() => {
        void openDrawerModerationProduct(product.id, product.productList)
      }}
      variant="outlined"
      className="min-w-[130px]"
    >
      Moderar
    </Button>
  )
}
