'use client'

import * as Accordion from '@radix-ui/react-accordion'
import {
	AccordionRoot,
	AccordionTrigger,
	AccordionContent,
	TitleAccordion,
} from './styles'
import Icon from '../Icon'

type AccordionProps = {
	title: string
	content: string
}

export const AccordionBase = ({ title, content }: AccordionProps) => {
	return (
		<AccordionRoot type='single' collapsible>
			<Accordion.Item value={title}>
				<Accordion.Header>
					<AccordionTrigger>
						<TitleAccordion>{title}</TitleAccordion>
						<Icon name='chevron-down' width='40' height='40' />
					</AccordionTrigger>
				</Accordion.Header>
				<AccordionContent>{content}</AccordionContent>
			</Accordion.Item>
		</AccordionRoot>
	)
}
