import { DialogDemo } from '@/components/atoms/Modal'

import { FormSignIn } from './FormSignIn'
import { FormSingUp } from './FormSingUp'
import * as S from './styles'

type PropsModal = {
	open: boolean
	tableValue: string
	setIsOpen: React.Dispatch<React.SetStateAction<boolean>>
}

export const ModalAuth = ({ open, tableValue, setIsOpen }: PropsModal) => {
	return (
		<DialogDemo open={open}>
			<>
				<S.TabClose>
					<S.StyledIcon
						name='close'
						height={20}
						width={20}
						onClick={() => setIsOpen(false)}
					/>
				</S.TabClose>
				<S.TabsRoot defaultValue={tableValue}>
					<S.TabsList>
						<S.TabsTrigger value='SingIn'>Entrar</S.TabsTrigger>
						<S.TabsTrigger value='SignUp'>Cadastrar</S.TabsTrigger>
					</S.TabsList>
					<S.TabsContent value='SingIn'>
						<FormSignIn />
					</S.TabsContent>
					<S.TabsContent value='SignUp'>
						<FormSingUp />
					</S.TabsContent>
				</S.TabsRoot>
			</>
		</DialogDemo>
	)
}
