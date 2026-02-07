export interface ImageLibraySelectedOptions {
  companyId?: number
  storeId?: number
  categories?: string[]
  subCategories?: string[]
  segments?: string[]
  subSegments?: string[]
  productType?: string[]
  period?: Array<Date | null>
}

export interface UploadFileParams {
  file: File
}

export interface ImageBankResponse {
  id: number
  ean: string
  description: string
  height: string
  width: string
  image_url: string
}

export interface ImageBankParams {
  companyId?: number
  storeId?: number
  categories?: Array<string>
  subcategories?: Array<string>
  segments?: Array<string>
  subsegments?: Array<string>
  productType?: Array<string>
  period?: Array<Date | null>
  perPage?: number
  page?: number
  eans?: string[]
  search?: string
  orderBy?: string
  orderDirection?: string
}

export interface UpdateProductParams {
  productId: number
  width: number | null
  height: number | null
}

export interface UpdateManyProductsBody {
  id: number
  height: number
  width: number
}

export interface UpdateImageProductParams {
  productId: number
  image: File
}

export interface ImageBank {
  id: number
  ean: string
  description: string
  height: string
  width: string
  imageUrl: string
}
