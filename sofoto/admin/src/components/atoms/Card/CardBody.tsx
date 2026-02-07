import { Box, useStyleConfig } from '@chakra-ui/react'

function CardBody(props: CustomCardProps) {
	const { children, ...rest } = props
	const styles = useStyleConfig('CardBody')

	return (
		<Box __css={styles} {...rest}>
			{children}
		</Box>
	)
}

export default CardBody
