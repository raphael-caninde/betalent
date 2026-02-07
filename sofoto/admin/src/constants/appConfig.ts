const COMPANY_NAME = 'Só Foto'
const APP_NAME = '@so-foto'
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL
const PREVIEW_URL = 'https://preview.sofoto.com.br/'
const S3_PREVIEW_URL = 'https://so-foto-preview.s3.us-east-2.amazon.com/'
const S3_TREATED_URL = 'https://so-foto-treated.s3.us-east-2.amazonaws.com/'
const S3_WATERMARK_URL = 'https://so-foto-watermark.s3.us-east-2.amazonaws.com/'
const TYPES = ['mainType', 'subType', 'generic']
const ROLES = ['admin', 'photographer']

export {
	COMPANY_NAME,
	APP_NAME,
	API_BASE_URL,
	ROLES,
	PREVIEW_URL,
	S3_PREVIEW_URL,
	S3_TREATED_URL,
	S3_WATERMARK_URL,
	TYPES,
}
