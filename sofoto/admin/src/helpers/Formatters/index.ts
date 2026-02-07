import {
	PREVIEW_URL,
	S3_TREATED_URL,
	S3_WATERMARK_URL,
} from '@/constants/appConfig'
import dayjs from 'dayjs'
import utc from 'dayjs/plugin/utc'

dayjs.extend(utc)
export default class Formatters {
	/**
	 * Adiciona um zero à esquerda do número
	 * @example
	 * Formatters.padWithZero(5) // 05
	 * Formatters.padWithZero(10) // 10
	 */
	public static padWithZero(value: number) {
		if (value && value.toString().length < 2) {
			return `0${value}`
		}

		return value
	}

	/**
	 * Transforma um número uma string formatada em reais
	 * @example
	 * Formatters.currency(100) // R$ 100,00
	 */
	public static currency(price: number) {
		return price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
	}

	/**
	 * Remove todos os caracteres que não forem númericos
	 * @example
	 * Formatters.removeNonDigits('310.064.846-39') // 31006484639
	 */
	public static removeNonDigits(string: string) {
		return string.replace(/\D+/g, '')
	}

	public static capitalize(string: string, all: boolean | undefined = true) {
		if (all) {
			const words = string.split(' ')
			const wordsCap = words.map(
				(word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
			)

			return wordsCap.join(' ')
		}

		return string.charAt(0).toUpperCase() + string.slice(1).toLowerCase()
	}

	/**
	 * Transforma a data em um formato específico
	 * @example
	 * Formatters.date('2023-04-07', 1) // 07 de abril de 2023
	 *
	 * @example
	 * Formatters.date('2023-04-20T03:00:00.000Z', 2) // 2023-04-07
	 */
	public static date(date: string, format: 1 | 2 | 3 | 4) {
		const _date = dayjs(date).locale('pt-br')

		const formats = {
			1: _date.format('DD [de] MMMM [de] YYYY'),
			2: _date.format('YYYY-MM-DD'),
			3: _date.format('DD/MM/YYYY'),
			4: _date.format('DD/MM/YYYY hh:mm:ss'),
		}

		return formats[format]
	}

	public static imageLink(
		bucket: 'preview' | 'treated' | 'watermark',
		slug: string
	) {
		const urls = {
			preview: `${PREVIEW_URL}${slug}`,
			treated: `${S3_TREATED_URL}${slug}`,
			watermark: `${S3_WATERMARK_URL}${slug}`,
		}

		return urls[bucket]
	}

	public static unixToDate(date: number, format: 1 | 2 | 3 | 4) {
		const _date = dayjs.unix(date).utc()

		const formats = {
			1: _date.format('YYYY-MM-DD HH:mm:ss'),
			2: _date.format('YYYY-MM-DD'),
			3: _date.format('DD [de] MMM [de] HH YYYY'),
			4: _date.format('DD/MM/YYYY HH:mm:ss'),
		}

		return formats[format]
	}

	public static cpf(value: string) {
		const valueFormated = value.replaceAll('.', '').replaceAll('-', '').length

		if (valueFormated === 11) {
			return value.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4')
		}

		return ''
	}
}
