interface ITextStyle {
	weight?: string | number
	family?: string
	color?: CanvasFillStrokeStyles['fillStyle']
	size?: string
	baseline?: CanvasTextBaseline
}

interface IImage {
	path: {
		horizontal: string
		vertical: string
	}
}

interface IText {
	text: string
	coordinates?: {
		horizontal: {
			x: number
			y: number
		}

		vertical: {
			x: number
			y: number
		}
	}
	style?: ITextStyle
}

interface IWithImageAndText {
	image: IImage
	texts: Array<IText>
}

export default class Watermark {
	constructor(private image: Blob) {}

	private async addImage({ path }: IImage) {
		const quality = 1

		const promise = new Promise((resolve, reject) => {
			const canvas = document.createElement('canvas')!
			const context = canvas.getContext('2d')!

			const image = document.createElement('img')

			image.src = URL.createObjectURL(this.image)

			image.onload = async () => {
				canvas.width = image.width
				canvas.height = image.height

				const isVertical = image.height > image.width

				// initializing the canvas with the original image
				context.drawImage(image, 0, 0, canvas.width, canvas.height)

				const _path = isVertical ? path.vertical : path.horizontal

				// loading the watermark image and transforming it into a pattern
				const result = await fetch(_path)
				const blob = await result.blob()
				const watermark = await createImageBitmap(blob)
				const _pattern = context.createPattern(watermark, 'no-repeat')!

				context.rect(0, 0, canvas.width, canvas.height)
				context.fillStyle = _pattern
				context.fill()

				return context.canvas.toBlob(
					(_blob) => resolve(_blob),
					'image/jpeg',
					quality
				)
			}

			image.onerror = () =>
				reject(new Error(`${this.image.name} is invalid image format.`))
		}) as Promise<Blob | null>

		const file = await promise

		if (!file) {
			throw new Error(`an error has occured on ${this.image.name}`)
		}

		this.image = file
	}

	private async addText({ text, coordinates, style }: IText) {
		const quality = 1

		const _style = {
			weight: style?.weight || 'bold',
			family: style?.family || 'serif',
			size: style?.size || '100px',
			color: style?.color || 'white',
			baseline: style?.baseline || 'middle',
		}

		const coordinatesFallback = {
			horizontal: {
				x: 0,
				y: 0,
				...coordinates?.horizontal,
			},
			vertical: {
				x: 0,
				y: 0,
				...coordinates?.vertical,
			},
		}

		const promise = new Promise((resolve, reject) => {
			const canvas = document.createElement('canvas')!

			const context = canvas.getContext('2d')!

			const image = document.createElement('img')

			image.src = URL.createObjectURL(this.image)

			image.onload = async () => {
				canvas.width = image.width
				canvas.height = image.height

				const isVertical = image.height > image.width

				const _coordinates = isVertical
					? coordinatesFallback.vertical
					: coordinatesFallback.horizontal

				// initializing the canvas with the original image
				context.drawImage(image, 0, 0, canvas.width, canvas.height)

				// adding a watermark text
				context.fillStyle = _style.color
				context.textBaseline = 'middle'
				context.font = `${_style.weight} ${_style.size} ${style?.family}`
				context.fillText(text, _coordinates.x, _coordinates.y)

				return context.canvas.toBlob(
					(blob) => resolve(blob),
					'image/jpeg',
					quality
				)
			}

			image.onerror = () =>
				reject(new Error(`${this.image.name} is invalid image format.`))
		}) as Promise<Blob | null>

		const file = await promise

		if (!file) {
			throw new Error(`an error has occured on ${this.image.name}`)
		}

		this.image = file
	}

	public async withImageAndText({ image, texts }: IWithImageAndText) {
		await this.addImage(image)

		for await (const text of texts) {
			await this.addText(text)
		}

		return this.image
	}
}
