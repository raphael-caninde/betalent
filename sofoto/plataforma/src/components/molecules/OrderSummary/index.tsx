import React from 'react'
import * as S from './styles'
import { currencyConvert } from '@/helpers/currencyValue'

type OrderSummaryProps = {
	oldPrice: number
	newPrice: number
}

// const getPrice = (imagesAge: number, comboDiscount: boolean) => {
//   if (comboDiscount) {
//     return { oldPrice: 24.90, newPrice: 18.40 }; // Exemplo para combo
//   }

//   if (imagesAge <= 21) {
//     return { oldPrice: 24.90, newPrice: 18.40 }; // Preço normal
//   } else if (imagesAge <= 30) {
//     return { oldPrice: 30.00, newPrice: 24.90 }; // Preço de 30 dias
//   } else {
//     return { oldPrice: 40.00, newPrice: 30.00 }; // Preço de 60 dias
//   }
// };

const OrderSummary = ({ oldPrice, newPrice }: OrderSummaryProps) => {
	// const { oldPrice, newPrice } = getPrice(imagesAge, comboDiscount);

	return (
		<div className='flex flex-col '>
			<span>
				<S.DiscountText>De: {currencyConvert(oldPrice)}</S.DiscountText>
			</span>
			<span>
				<S.PriceBox>
					Por: <br></br>
					{currencyConvert(newPrice)}
				</S.PriceBox>
			</span>
		</div>
	)
}

export default OrderSummary
