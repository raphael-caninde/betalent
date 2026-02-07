import { Buffer } from 'buffer'

export default async function BlobToBuffer(file: Blob) {
	const buffer = await new Promise<Buffer>((resolve, reject) => {
		const reader = new FileReader()

		reader.onerror = reject
		reader.onload = () => {
			resolve(Buffer.from(reader.result as ArrayBuffer))
		}
		reader.readAsArrayBuffer(file)
	})

	return buffer
}
