import { usePathname, useSearchParams } from 'next/navigation'
import * as S from './styles'
import { forwardRef, useCallback, useEffect } from 'react'

interface CardFilterProps {
	subType: string
	clearFilter: (filterName: string) => void
	onSearch: () => void
	onView: () => void
	imageView: boolean
	code: string
}
const CardFilter = forwardRef<HTMLDivElement, CardFilterProps>(
	(
		{
			subType,
			clearFilter,
			onSearch,
			onView,
			imageView,
			code,
		}: CardFilterProps,
		ref
	) => {
		const searchParams = useSearchParams()!
		const type = searchParams.get('mainType')
		const pathname = usePathname()
		const genericType = searchParams.get('genericType')

		const filters = [type, subType, genericType, code]

		return (
			<S.StyledSection>
				<S.Filters ref={ref}>
					{filters &&
						filters.map((filters, index) => {
							if (filters) {
								const filterName = [
									'mainType',
									'subType',
									'genericType',
									'code',
								][index]
								return (
									<S.Tag>
										<S.TagText>{filters}</S.TagText>
										<S.Dismiss
											name='dismiss'
											width={16}
											height={16}
											onClick={() => {
												clearFilter(filterName)
											}}
										/>
									</S.Tag>
								)
							}
						})}
				</S.Filters>
				<S.Line />
				<S.View>
					<S.IconText onClick={onView}>
						<S.Dismiss
							name={imageView ? 'sharp' : 'sharp-app'}
							width={24}
							height={24}
						/>

						<S.Text>VISUALIZAÇÃO</S.Text>
					</S.IconText>
					<S.IconText onClick={onSearch}>
						<S.Dismiss name='dark-search' width={24} height={24} />
						<S.Text>BUSCAR</S.Text>
					</S.IconText>
				</S.View>
			</S.StyledSection>
		)
	}
)
export default CardFilter
