'use client'

import React from 'react'
import styled from 'styled-components'
import Typography from '../Typography'
import { theme } from '@/styles/theme'

export const TagStatus = styled(Typography.Body)`
	margin: 0px auto;

	text-align: center;
	color: ${theme.colors.green2};
	font-size: 16px;
	font-style: normal;
	font-weight: 700;
	line-height: 20px;

	span {
		height: 20px;
	}
`
export const TagAwait = styled(Typography.Body)`
	margin: 0px auto;

	text-align: center;
	font-size: 16px;
	font-style: normal;
	font-weight: 700;
	line-height: 20px;
	color: ${theme.colors.primary11};

	span {
		height: 20px;
	}
`

export const TagCanceled = styled(Typography.Body)`
	margin: 0px auto;

	text-align: center;
	font-size: 16px;
	font-style: normal;
	font-weight: 700;
	line-height: 20px;
	color: ${theme.colors.primary11};

	span {
		height: 18px;
	}
`
interface PropsTags {
	status?: string
	type?: 'physical'
}

export default function Tags({ status, type }: PropsTags) {
	if (status === 'cancelled') {
		return <TagAwait>Pendente</TagAwait>
	}

	if (type === 'physical') {
		if (status === 'dispatched') {
			return <TagStatus>Despachado</TagStatus>
		}
		if (status === 'paid') {
			return <TagAwait>Em fabricação</TagAwait>
		}
		if (status === 'delivered') {
			return <TagStatus>Entregue</TagStatus>
		}
		if (status === 'pending') {
			return <TagAwait>Aguardando finalização da compra</TagAwait>
		}
		if (status === 'awaiting_payment') {
			return <TagAwait>Aguardando pagamento</TagAwait>
		}
	} else {
		if (status === 'pending') {
			return <TagAwait>Aguardando pagamento</TagAwait>
		}
		if (status === 'paid') {
			return <TagAwait>Aguardando preparação das fotos</TagAwait>
		}
	}

	return null
}
