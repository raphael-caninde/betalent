export interface ServiceOrderS3DTO {
  serviceOrderId: string
  mimetype: string
}

export interface DocumentS3DTO {
  employeeId: string
  mimetype: string
}

export interface ResponseUploadDTO {
  signedUrl: string
  url: string
}
