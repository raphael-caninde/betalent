import type { Meta } from '@/core/model/models/meta'

export interface PlanogramProductsQueryParams {
  storeIds?: Array<number> | number
  planogramsIds?: Array<number> | number
  perPage?: number
  page?: number
  orderBy?: string
  orderDirection?: 'asc' | 'desc' | ''
  search?: string
  paginate?: boolean
  grouped?: number
  companyId?: number
}

export interface PlanogramProducts {
  data: Product[]
  meta: Meta
}

export interface GondulaProduct {
  id: number
  productId: number
  module: number
  shelf: number
  ean: string
  description: string
  front: number
  overlap: number
  back: number
  imageWidth: number
  position: number
  pointOfSale: number
  details: {
    description: string
    ean: string
    cost: number
    registrationDate: string
    id: number
    sales: {
      averageCost: number
      averageMargin: number
      averagePrice: number
      soldQuantity: number
      totalSold: number
    }
    soldPrice: number
    stock: number
  }
  productClientId: number
  removed: number
  manuallyAdd: number
  rotation: number
  type: null | string
  status: string
  newProduct: number
  lowPerformance: number
}

export interface Product {
  averageCost: number
  averageMargin: number
  createdAt: string
  front: number
  module: number
  overlap: number
  position: number
  shelf: number
  soldQuantity: number
  totalProductsAtShelf: number
  totalSold: number
  id: number
  planogramId: number
  productId: number
  ean: string
  back: number
  pointOfSale: boolean
  description: string
  planogramName: string
  supplier: string
  stock: number
  storeId: number
  storeName: string
  productClientId: number
}

export interface GraphProduct {
  ean: string
  occupation: number
  occupationPercent: number
  totalSold: number
  totalSoldPercent: number
  totalSoldQuantity: number
  totalSoldQuantityPercent: number
}

export interface GraphSupplier {
  cnpj: string
  id: number
  itens: GraphProduct[]
  name: string
  occupation: number
  occupationPercent: number
  totalSold: number
  totalSoldPercent: number
  totalSoldQuantity: number
  totalSoldQuantityPercent: number
}

export interface ProductBody {
  id: number | null
  productId: number
  ean: string
  back: number
  description: string
  front: number
  module: number
  overlap: number
  position: number
  shelf: number
  removed: number
  point_of_sale: number
  image_width: number
  manually_add: number
  rotation_angle: number
  image_type: string | null
}

export function planogramProductsFromJson(json: Record<string, any>): Product {
  return {
    id: json.id,
    planogramId: json.planogram_id,
    productId: json.product_id,
    ean: json.ean,
    back: json.back,
    pointOfSale: json.point_of_sale,
    description: json.description,
    planogramName: json.planogram_name,
    supplier: json.supplier,
    stock: json.stock,
    storeId: json.store_id,
    storeName: json.store_name,
    averageCost: json.average_cost,
    averageMargin: json.average_margin,
    createdAt: json.created_at,
    front: json.front,
    module: json.module,
    overlap: json.overlap,
    position: json.position,
    shelf: json.shelf,
    soldQuantity: json.sold_quantity,
    totalProductsAtShelf: json.total_products_at_shelf,
    totalSold: json.total_sold,
    productClientId: Number(json.product_client_id)
  }
}

export function gondulaProductsFromJson(json: Record<string, any>): GondulaProduct {
  return {
    id: json.id,
    productId: json.product_id,
    ean: json.ean,
    back: json.back,
    pointOfSale: json.point_of_sale,
    description: json.description,
    front: json.front,
    module: json.module,
    overlap: json.overlap,
    position: json.position,
    shelf: json.shelf,
    imageWidth: json.image_width,
    details: {
      id: json.product.id,
      description: json.product.description,
      ean: json.product.ean,
      stock: json.product.stock,
      cost: json.product.cost,
      registrationDate: json.product.product_registration_date,
      soldPrice: json.product.sold_price,
      sales: {
        averageCost: json.product.sales.average_cost,
        averageMargin: json.product.sales.average_margin,
        averagePrice: json.product.sales.average_price,
        soldQuantity: json.product.sales.sold_quantity,
        totalSold: json.product.sales.total_sold
      }
    },
    type: json.image_type,
    manuallyAdd: json.manually_add,
    productClientId: Number(json.product_client_id),
    removed: json.removed,
    rotation: json.rotation_angle,
    newProduct: json.new_product,
    lowPerformance: json.low_performance,
    status: json.status
  }
}

export function graphProductFromJson(json: Record<string, any>): GraphProduct {
  return {
    ean: json.ean,
    occupation: json.occupation,
    occupationPercent: json.occupation_percent,
    totalSold: json.total_sold,
    totalSoldPercent: json.total_sold_percent,
    totalSoldQuantity: json.total_sold_quantity,
    totalSoldQuantityPercent: json.total_sold_quantity_percent
  }
}

export function graphSupplierFromJson(json: Record<string, any>): GraphSupplier {
  return {
    cnpj: json.cnpj,
    id: json.id,
    name: json.name,
    occupation: json.occupation,
    occupationPercent: json.occupation_percent,
    totalSold: json.total_sold,
    totalSoldPercent: json.total_sold_percent,
    totalSoldQuantity: json.total_sold_quantity,
    totalSoldQuantityPercent: json.total_sold_quantity_percent,
    itens: json.itens ? json.itens.map(graphProductFromJson) : []
  }
}

export function graphProductsFromJson(json: Record<string, any>): GraphProducts {
  return {
    ean: json.ean,
    occupation: json.occupation,
    totalSold: json.total_sold,
    totalSoldQuantity: json.total_sold_quantity,
    occupationPercent: json.occupation_percent,
    totalSoldPercent: json.total_sold_percent,
    totalSoldQuantityPercent: json.total_sold_quantity_percent
  }
}

export interface GraphProducts {
  ean: string
  occupation: number
  totalSold: number
  totalSoldQuantity: number
  occupationPercent: number
  totalSoldPercent: number
  totalSoldQuantityPercent: number
}
