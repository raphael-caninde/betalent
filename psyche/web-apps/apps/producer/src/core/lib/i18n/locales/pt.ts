export const pt = {
	locale: 'pt',
	auth: {
		title: 'Bem-vindo',
		description: 'O futuro começa nas suas mãos com o Turing.',
		login: {
			title: 'Login',
			email: 'E-mail',
			password: 'Senha',
			remember: 'Lembrar-me',
			forgetPassword: 'Esqueceu a senha?',
			enter: 'Entrar',
			noAccount: 'Não tem uma conta?',
			register: 'Crie agora',
			otherOptions: 'Ou, acesse com',
			google: 'Google',
			apple: 'Apple',
		},
		register: {
			title: 'Cadastrar',
			name: 'Nome',
			email: 'E-mail',
			phone: 'Telefone',
			password: 'Senha',
			confirmPassword: 'Confirmar senha',
			enter: 'Cadastrar',
		},
		validation: {
			emailInvalid: 'Email inválido',
			emailRequired: 'Email é obrigatório',
			phoneRequired: 'Telefone é obrigatório',
			phoneInvalid: 'Telefone inválido',
			passwordMin: 'A senha deve ter pelo menos 8 caracteres',
			passwordRequired: 'Senha é obrigatória',
			passwordMatch: 'As senhas não coincidem',
			nameMin: 'Digite seu nome completo',
			nameRequired: 'Nome é obrigatório',
		},
		terms: {
			title:
				'Estou de acordo com os <terms>{{terms}}</terms> e <policy>{{policy}}</policy> do <turing>{{turing}}</turing>',
			terms: 'termos de serviço',
			policy: 'política de privacidade',
			turing: 'Turing',
			use: 'Termos de uso',
			and: 'e',
			privacy: 'Políticas de privacidade',
			useTuring: 'Termos e condições gerais de uso do aplicativo Turing',
			privacyTuring: 'Política de privacidade de uso do aplicativo Turing',
		},
	},
	aiChat: {
		title: 'Chat IA',
		formAriaLabel: 'Formulário de mensagem do chat',
		inputPlaceholder: 'Faça uma pergunta',
		inputButtonAriaLabel: 'Enviar mensagem',
		copyButtonAriaLabel: 'Copiar mensagem',
		menu: {
			chat: 'Chat IA',
			history: 'Histórico',
			settings: 'Configurações',
			home: 'Home',
			agriculturalVision: 'Visão agrícola',
		},
		errors: {
			aiMessage:
				'Ocorreu um erro ao tentar processar a mensagem. Por favor, tente novamente. Se o erro persistir, entre em contato com o suporte.',
		},
	},
	aiChatHistory: {
		title: 'Histórico',
		backButtonAriaLabel: 'Voltar para a página anterior',
		emptyHistory: 'Nenhum chat para exibir.',
		error: 'Ocorreu um erro ao buscar o histórico de chat.',
		expandedChatButtonAriaLabel: 'Recolher detalhes',
		collapsedChatButtonAriaLabel: 'Expandir detalhes',
		seeMore: 'mais',
		Today: 'Hoje',
		Yesterday: 'Ontem',
		'This Week': 'Essa Semana',
		'This Month': 'Esse Mês',
	},
	menuProfile: {
		header: {
			title: [
				{ title: 'Perfil', path: 'profile' },
				{ title: 'Fazenda', path: 'farm' },
			],
			description: 'Gerencie sua conta e seus talhões',
		},
		myProfile: 'Meu perfil',
		settings: 'Configurações',
		menuOptions: {
			personalData: 'Dados pessoais',
			yourFarmData: 'Dados da sua fazenda',
			address: 'Endereço',
			security: 'Segurança',
			privacy: 'Privacidade',
			help: 'Ajuda',
		},
		editImage: 'Editar imagem',
		signOut: 'Finalizar sessão',
		save: 'Salvar',
		cancel: 'Cancelar',
		accessibilityDescription:
			'Aqui você pode acessar suas configurações e opções do usuário.',
	},
	privacy: {
		header: {
			title: 'Privacidade',
			subtitle: 'Controle as configurações de\nprivacidade da sua conta',
		},
		cardLink1: {
			text: 'Administrar permissões',
			description:
				'Ajuste as permissões de privacidade para receber conteúdo personalizado.',
		},
		cardLink2: {
			text: 'Configuração de cookie',
			description:
				'Saiba quais tipos de cookies utilizamos e ajuste suas preferências.',
		},
		cardLink3: {
			text: 'Cancelar conta',
			description:
				'Solicite o cancelamento da sua conta e a exclusão dos seus dados pessoais.',
		},
		permissions: {
			title: 'Administrar permissões',
			subtitle: 'Controle as permissões de privacidade',
			card1: {
				text: 'Essas mudanças podem levar até 7 dias para serem aplicadas.',
			},
			card2: {
				text: 'Dados de localização essenciais para sua segurança',
				description:
					'Essa permissão é mantida ativa porque utilizamos dados de sua localização para garantir a segurança da sua conta.',
			},
			card3: {
				text: 'Dados de localização para oferecer uma experiência personalizada',
				description:
					'Mantenha a permissão de localização ativa para exibir informações, serviços e benefícios relevantes para você.',
			},
		},
		cookies: {
			title: 'Configuração de cookie',
			subtitle: 'Controle as permissões de cookies',
			card1: {
				text: 'Cookies são pequenos arquivos armazenados no seu dispositivo que ajudam os sites a lembrar suas preferências e melhorar a navegação, além de personalizar conteúdos e anúncios.',
			},
			card2: {
				text: 'Cookies essenciais',
				description:
					'Esses cookies são usados para reconhecer sua identidade, salvar suas configurações e garantir a segurança da sua conta. Não podem ser desativados, pois são essenciais para o funcionamento do Turing.',
			},
			card3: {
				text: 'Cookies de análise',
				description:
					'Eles ajudam a entender suas preferências e a exibir informações mais relevantes para você.',
			},
			card4: {
				text: 'Cookies de desempenho',
				description: 'Eles ajudam a aprimorar algumas funções do Turing.',
			},
			card5: {
				text: 'Cookies funcionais',
				description: 'Eles ajudam a garantir o bom desempenho do Turing.',
			},
		},
	},
	onboarding: {
		backButton: 'Voltar',
		nextButton: 'Próximo',
		questions: {
			businessTypes: 'Seu tipo de negócio é',
			businessRoles: 'Você é',
			objectives: 'O que você fará aqui é',
			cultures: 'Suas culturas são',
			farmSizes: 'O tamanho da sua área de cultivo é',
		},
		toast: {
			error: 'Ocorreu um erro inesperado',
			registerSuccess: 'Respostas cadastradas com sucesso',
		},
		form: {
			title: 'Cadastre sua fazenda',
			description:
				'Agora que voce tem seu espaco criado, vamos cadastrar sua fazenda.',
			editImageButton: 'Editar imagem',
			farmNameLabel: 'Nome da fazenda',
			farmNamePlaceholder: 'Yellowstone',
			cepLabel: 'CEP',
			cepPlaceholder: '12238-565',
			addressLabel: 'Endereço',
			addressPlaceholder: 'Estrada rural 456',
			numberLabel: 'Número',
			numberPlaceholder: '1234',
			complementLabel: 'Complemento',
			complementPlaceholder: 'Ao lado do Campo do Sol',
			neighborhoodLabel: 'Bairro/Localidade',
			neighborhoodPlaceholder: 'São Joaquim do Oeste',
			cityLabel: 'Município',
			cityPlaceholder: 'Jardim Vale do Sol',
			UFLabel: 'UF',
			UFPlaceholder: 'São Paulo - SP',
			register: 'Cadastrar',
			save: 'Salvar',
			validations: {
				requiredName: 'Digite o nome da fazenda',
				requiredCEP: 'Digite o CEP',
				invalidCEP: 'CEP inválido',
				requiredAddress: 'Digite o endereço',
				requiredCity: 'Digite o município',
				requiredUF: 'Digite a UF',
			},
			toast: {
				registerSuccessTitle: 'Cadastros finalizados!',
				registerSuccessDescription:
					'Agora você pode aproveitar o Turing ao máximo.',
				toastButton: 'Vamos Lá!',
				editSuccess: 'Fazenda editada com sucesso',
				error: 'Ocorreu um erro inesperado',
			},
		},
	},
};

export type Translations = typeof pt;
