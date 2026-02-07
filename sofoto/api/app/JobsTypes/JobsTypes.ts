import { DateTime } from 'luxon'

import { Type } from 'App/Models/Product'
import { Payment } from 'App/Services/Payments/Payment'

export type ForgotPasswordEmailType = {
  data: {
    email: string
    token: string
  }
}

export type PaymentReceivedEmailType = {
  data: {
    email: string
  }
}

export type PaymentReceivedType = {
  data: {
    transactionId: number
    payment: Payment
  }
}

export type OrderDeliveredEmailType = {
  data: {
    email: string
    type: Type
    orderNumber: number
  }
}

export type OrderReceivedEmailType = {
  data: {
    email: string
    type: Type
    orderNumber: number
    orderImages: Array<unknown>
    value: number
  }
}

export type InterBankGetTokensType = {
  data: {
    teamId: number
  }
}

export type WhatsAppOrderType = {
  data: {
    orderId: number
  }
}

export type WhatsAppTokenType = {
  data: {
    clientId: number
    token: string
  }
}

export type DriveGetOrderImagesJobType = {
  rootFolderId: string
  googleAuthId: number
}

export type DriveProcessImageJobType = {
  rootFolderId: string
  file: {
    id: number
    orderId: number
    code: string
    takenAt: string
  }
  googleAuthId: number
}

export type ImageMetadataType = {
  date?: string
}

export type FileMetadataType = {
  name: string
  id: string
  size?: number
  mimeType?: string
  modifiedTime?: string
  imageMetadata?: ImageMetadataType | null
  isImage: boolean
  code: string | null
  takenAt: DateTime | null
  matchedWithModel: boolean
  modelImageId?: number
  hasPaidOrder: boolean
}

export type MetadataErrorType = {
  fileName: string
  error: string
  fileId: string
}

export type UpdatedOrderImageType = {
  orderId: number
  treatedLink: string
}

export type DownloadedFileType = {
  name: string
  filePath: string
  size?: number
  id: string
  modelImageId: number
  s3Key: string
  uploadedToS3: boolean
  updatedOrderImages: UpdatedOrderImageType[]
  deletedFromDrive?: boolean
}

export type DownloadErrorType = {
  fileName: string
  error: string
  fileId: string
}
