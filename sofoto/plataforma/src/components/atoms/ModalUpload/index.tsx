'use client'

import React, { useState } from 'react'

import * as Dialog from '@radix-ui/react-dialog'
import { useDropzone } from 'react-dropzone'

import {
	DialogContent,
	DialogOverlay,
	DialogRoot,
	ButtonClose,
	DropzoneContainer,
	DropzoneDiv,
	Title,
	CheckboxContainer,
	ButtonsContainer,
	TextDropzonePic,
	ImageUpload,
	ButtonRemove,
	ButttonDesk,
	ButttonMobile,
	FileImageContainer,
	FileImageDropContainer,
} from './styles'
import { Button, ButtonOutlined, Icon } from '@/components/atoms'
import CheckboxComponent from '../Checkbox'
import { CircularProgress } from './CircularProgress'
import { ProgressComplete } from './ProgressComplete'
import { useSession } from 'next-auth/react'
import ProductsService from '@/services/productService'
import CartService from '@/services/cartService'
import { useRouter } from 'next/navigation'

type PropsModal = {
	open: boolean
	setIsOpen: React.Dispatch<React.SetStateAction<boolean>>
	productId: number
}

export const ModalUpload = ({
	open,
	setIsOpen,
	productId,
	...props
}: PropsModal) => {
	const [acceptedFiles, setAcceptedFiles] = useState<Array<File>>([])
	const [check, setCheck] = useState(false)
	const [loading, setloading] = useState(false)
	const [success, setSuccess] = useState(false)
	const [percent, setPercent] = useState(0)

	const router = useRouter()
	const { data: session } = useSession()

	const tokenSession = session?.user.user.response.token
	const clientId = session?.user.user.id

	const handleClose = () => {
		setIsOpen(false)
		setAcceptedFiles([])
		setloading(false)
		setSuccess(false)
		setCheck(false)
	}

	const handleUpload = async () => {
		if (acceptedFiles && acceptedFiles.length > 0 && tokenSession) {
			setloading(true)

			try {
				const formData = new FormData()
				formData.append('image', acceptedFiles[0])
				const { response } = await ProductsService.sendImageUpload(
					formData,
					tokenSession,
					setPercent
				)
				await CartService.insertCartItems({
					action: 'insert',
					itemType: 'physical',
					item: {
						productId: productId,
						productManualImage: response.image,
					},
					clientId: clientId,
					token: tokenSession,
				})

				setSuccess(true)
				router.push('/carrinho-fisico')
			} catch {}
		}
	}

	function Dropzone() {
		const { getRootProps, getInputProps, open, isDragAccept, isDragReject } =
			useDropzone({
				noClick: true,
				noKeyboard: true,
				multiple: false,
				accept: {
					'image/jpeg': [],
				},
				onDrop: (acceptedFiles) => {
					setAcceptedFiles([...acceptedFiles])
				},
			})

		const removeFile = (index: number) => {
			const newFiles = [...acceptedFiles]
			newFiles.splice(index, 1)
			setAcceptedFiles(newFiles)
		}

		const files = acceptedFiles.map((file: any, index) => (
			<FileImageContainer key={file.path}>
				<ImageUpload src={URL.createObjectURL(file)} />
				<ButtonRemove
					onClick={() => {
						removeFile(index)
					}}
				>
					<Icon name='dismiss-20' width='32' height='32' />
				</ButtonRemove>
			</FileImageContainer>
		))

		return (
			<DropzoneContainer>
				<DropzoneDiv {...getRootProps({ isDragAccept, isDragReject })}>
					{loading ? (
						<>
							{success ? (
								<ProgressComplete />
							) : (
								<CircularProgress percentage={percent} />
							)}
						</>
					) : (
						<>
							<input {...getInputProps()} />
							<h6>Escolha a imagem</h6>
							<p>Arraste e solte um arquivo</p>
							<ButttonDesk type='button' onClick={open}>
								Ou escolha um arquivo aqui...
							</ButttonDesk>

							{files.length > 0 ? (
								<FileImageDropContainer>{files}</FileImageDropContainer>
							) : (
								<ButttonMobile type='button' onClick={open}>
									Escolha uma imagem
								</ButttonMobile>
							)}
						</>
					)}
				</DropzoneDiv>
				<aside>
					<ul>{files}</ul>
				</aside>
			</DropzoneContainer>
		)
	}

	return (
		<DialogRoot open={open}>
			<Dialog.Portal>
				<DialogOverlay onClick={handleClose} />
				<DialogContent style={{ ...props }}>
					<ButtonClose onClick={handleClose}>
						<Icon name='dismiss-20' width='32' height='32' />
					</ButtonClose>
					<Title>Inserir imagem</Title>

					<Dropzone />

					<TextDropzonePic>
						Envie a foto na melhor qualidade disponível sem cortes. De
						preferencia sem ter passado pro nenhum aplicativo de mensagem ou
						edição. O envio deve ser de apensas 1 arquivo no formato .JPG
					</TextDropzonePic>
					<CheckboxContainer>
						<CheckboxComponent
							label='ESTOU CIENTE que a qualidade da foto anexada influenciará o resultado final do serviço.'
							onCheck={setCheck}
							checked={check}
						/>
					</CheckboxContainer>
					<ButtonsContainer>
						<ButtonOutlined onClick={handleClose}>Cancelar</ButtonOutlined>
						<Button
							green
							disabled={!check || acceptedFiles.length === 0}
							onClick={handleUpload}
						>
							Comprar
						</Button>
					</ButtonsContainer>
				</DialogContent>
			</Dialog.Portal>
		</DialogRoot>
	)
}
