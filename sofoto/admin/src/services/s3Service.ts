import { S3Model } from '@/models'

function useSendImage() {
	async function execute({ file, url }: S3Model.SendImage) {
		await fetch(url, {
			method: 'PUT',
			body: file,
		})
	}

	return { execute }
}

export default { uploadImage: useSendImage }
