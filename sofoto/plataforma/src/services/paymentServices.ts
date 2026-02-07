import { Api } from '@/config/api'
import CatchAxios from '@/helpers/catchAxios'
import {
	PaymentStepOneRequest,
	PaymentStepOneResponse,
	PaymentStepTwoPedingRequest,
	PaymentStepTwoRequest,
	PaymentStepTwoResponse,
	PaymentPhysicalStepTwoRequest,
} from '@/models/payment.model'

export default class PaymentService {
	// @CatchAxios('', true)
	public static async paymentStepOne({
		token,
	}: PaymentStepOneRequest): Promise<PaymentStepOneResponse> {
		const response: PaymentStepOneResponse = await Api.post(
			`/checkout/stepOne`,
			undefined,
			{
				headers: {
					Authorization: `Bearer ${token}`,
				},
				cache: false,
			}
		)

		return response
	}

	public static async paymentStepTwo({
		orderId,
		paymentMethod,
		token,
	}: PaymentStepTwoRequest): Promise<PaymentStepTwoResponse> {
		const response: PaymentStepTwoResponse = await Api.post(
			`/checkout/stepTwo`,
			{ orderId, paymentMethod },
			{
				headers: {
					Authorization: `Bearer ${token}`,
				},
				cache: false,
			}
		)

		return response
	}

	public static async paymentStepTwoPeding({
		orderId,
		token,
	}: PaymentStepTwoPedingRequest): Promise<PaymentStepTwoResponse> {
		const response: PaymentStepTwoResponse = await Api.get(
			`/orders/${orderId}/payment`,
			{
				headers: {
					Authorization: `Bearer ${token}`,
				},
				cache: false,
			}
		)
		return response
	}

	public static async physicalPaymentStepOne(
		token: string
	): Promise<PaymentStepOneResponse> {
		const response: PaymentStepOneResponse = await Api.post(
			`/physical/checkout/stepOne `,
			undefined,
			{
				headers: {
					Authorization: `Bearer ${token}`,
				},
				cache: false,
			}
		)

		return response
	}

	public static async physicalPaymentStepTwo(
		payload: PaymentPhysicalStepTwoRequest,
		token: string
	): Promise<PaymentStepTwoResponse> {
		const response: PaymentStepTwoResponse = await Api.post(
			`/physical/checkout/stepTwo`,
			payload,
			{
				headers: {
					Authorization: `Bearer ${token}`,
				},
				cache: false,
			}
		)

		return response
	}
}
