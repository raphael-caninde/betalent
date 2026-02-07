import * as Dialog from '@radix-ui/react-dialog';
import './styles.css';

import exclamationMark from '../../../../public/images/ModalRedirect/ExclamationMark.svg'
import video from '../../../../public/images/ModalRedirect/video.gif'
import Image from 'next/image';

type PropsModal = {
	open: boolean
	setIsOpen: React.Dispatch<React.SetStateAction<boolean>>
}

const ModalRedirectBrowser = ({ open, setIsOpen }: PropsModal) => {
	return (
		<Dialog.Root open={open} onOpenChange={setIsOpen}>
		  	<Dialog.Portal>
				<Dialog.Overlay className="modal-overlay" />
				<Dialog.Content className="modal-content">
					<section className='header-section'>
						<Image src={exclamationMark} alt="Ícone de atenção" className='exclamation-icon'/>
						<Dialog.Title className="modal-title">ATENÇÃO</Dialog.Title>
					</section>
					<Dialog.Description className="modal-description">
						Evite problemas ao acessar pelo celular
						<ul className='description-list'>
							<li>Clique nos "..."</li>
							<li>Selecione a opção de "Abrir pelo navegador externo" e encontre sua foto!</li>
						</ul>
					</Dialog.Description>
					<Image src={video} alt="Explicação ao usuário" className='gif'/>
					<Dialog.Close asChild>
						<button className="modal-close-button">Entendi</button>
					</Dialog.Close>
				</Dialog.Content>
		  	</Dialog.Portal>
		</Dialog.Root>
	  );
  };

  export default ModalRedirectBrowser