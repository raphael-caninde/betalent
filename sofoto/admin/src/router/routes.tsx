import { BsImageAlt, BsMicrosoftTeams } from 'react-icons/bs'
import {
	MdPerson,
	MdHome,
	MdEvent,
	MdBookmarks,
	MdAddShoppingCart,
	MdOutlineSupervisorAccount,
	MdImageSearch,
	MdBook,
	MdPriceChange,
} from 'react-icons/md'

import {
	Dashboard,
	Event,
	EventUploadImage,
	Events,
	Order,
	Orders,
	Profile,
	Users,
	Settings,
	Teams,
} from '@/views/Admin'
import Client from '@/views/Admin/Client'
import Clients from '@/views/Admin/Clients'
import EventFastUploader from '@/views/Admin/EventFastUploader'
import EventFreeUploader from '@/views/Admin/EventFreeUploader'
import EventReport from '@/views/Admin/EventReport'
import FastGrouper from '@/views/Admin/FastGrouper'
import FastGrouperEvent from '@/views/Admin/FastGrouperEvent'
import Groups from '@/views/Admin/Groups'
import Pricing from '@/views/Admin/Pricing'
import Products from '@/views/Admin/Products'
import Tags from '@/views/Admin/Tags'
import { ChangePassword, ForgotPassword, SignIn } from '@/views/Auth'
import { Icon } from '@chakra-ui/react'

const routes: Array<RoutesType> = [
	{
		name: 'Dashboard',
		path: '/dashboard',
		layout: 'admin',
		icon: <Icon as={MdHome} width='20px' height='20px' color='inherit' />,
		component: Dashboard,
		roles: ['master', 'admin'],
	},
	{
		name: 'Eventos',
		path: '/eventos',
		layout: 'admin',
		icon: <Icon as={MdEvent} width='20px' height='20px' color='inherit' />,
		component: Events,
		roles: ['master', 'admin', 'photographer'],
	},
	{
		name: 'Fast Uploader',
		path: '/eventos/:id/fast-uploader',
		layout: 'admin',
		hideInSidebar: true,
		icon: <Icon as={MdEvent} width='20px' height='20px' color='inherit' />,
		component: EventFastUploader,
		roles: ['master', 'admin', 'photographer'],
	},
	{
		name: 'Free Uploader',
		path: '/eventos/:id/free-uploader',
		layout: 'admin',
		hideInSidebar: true,
		icon: <Icon as={MdEvent} width='20px' height='20px' color='inherit' />,
		component: EventFreeUploader,
		roles: ['master', 'admin', 'photographer'],
	},
	{
		name: 'Fast Grouper',
		path: '/fast-grouper',
		layout: 'admin',
		icon: <Icon as={MdEvent} width='20px' height='20px' color='inherit' />,
		component: FastGrouper,
		roles: ['master', 'admin', 'photographer'],
	},
	{
		name: 'Fast Grouper',
		path: '/fast-grouper/:id',
		layout: 'admin',
		component: FastGrouperEvent,
		hideInSidebar: true,
		roles: ['master', 'admin', 'photographer'],
	},
	{
		name: 'Evento',
		path: '/eventos/:id',
		layout: 'admin',
		component: Event,
		hideInSidebar: true,
		roles: ['master', 'admin', 'photographer'],
	},
	{
		name: 'Relatório',
		path: '/eventos/:id/relatorio',
		layout: 'admin',
		component: EventReport,
		hideInSidebar: true,
		roles: ['master', 'admin', 'photographer'],
	},
	{
		name: 'Adicionar Imagens',
		path: '/eventos/:id/upload',
		layout: 'admin',
		component: EventUploadImage,
		hideInSidebar: true,
		roles: ['master', 'admin', 'photographer'],
	},
	{
		name: 'Grupos',
		path: '/grupos',
		layout: 'admin',
		icon: (
			<Icon as={MdImageSearch} width='20px' height='20px' color='inherit' />
		),
		component: Groups,
		roles: ['master', 'admin', 'photographer'],
	},
	{
		name: 'Entrar',
		path: '/entrar',
		layout: 'auth',
		component: SignIn,
		hideInSidebar: true,
		roles: ['master', 'admin'],
	},
	{
		name: 'Esqueci a senha',
		path: '/esqueci-a-senha',
		layout: 'auth',
		component: ForgotPassword,
		hideInSidebar: true,
		roles: ['master', 'admin'],
	},
	{
		name: 'Alterar senha',
		path: '/alterar-senha/:token?',
		layout: 'auth',
		component: ChangePassword,
		hideInSidebar: true,
		roles: ['master', 'admin'],
	},
	{
		name: 'Tags',
		path: '/tags',
		layout: 'admin',
		icon: <Icon as={MdBookmarks} width='20px' height='20px' color='inherit' />,
		component: Tags,
		roles: ['master', 'admin'],
	},
	{
		name: 'Vendas',
		path: '/vendas',
		layout: 'admin',
		icon: (
			<Icon as={MdAddShoppingCart} width='20px' height='20px' color='inherit' />
		),
		component: Orders,
		roles: ['master', 'admin', 'photographer'],
	},
	{
		name: 'Produtos',
		path: '/produtos',
		layout: 'admin',
		icon: <Icon as={MdBook} width='20px' height='20px' color='inherit' />,
		component: Products,
		roles: ['master'],
	},

	{
		name: 'Precificação',
		path: '/precificacao',
		layout: 'admin',
		icon: (
			<Icon as={MdPriceChange} width='20px' height='20px' color='inherit' />
		),
		component: Pricing,
		roles: ['admin', 'master'],
	},
	{
		name: 'Pedido',
		path: '/vendas/:id',
		layout: 'admin',
		component: Order,
		hideInSidebar: true,
		roles: ['master', 'admin'],
	},
	{
		name: 'Clientes',
		path: '/clientes',
		layout: 'admin',
		icon: (
			<Icon
				as={MdOutlineSupervisorAccount}
				width='20px'
				height='20px'
				color='inherit'
			/>
		),
		component: Clients,
		roles: ['master'],
	},
	{
		name: 'Cliente',
		path: '/clientes/:id',
		layout: 'admin',
		component: Client,
		hideInSidebar: true,
		roles: ['master'],
	},
	{
		name: 'Usuários',
		path: '/usuarios',
		layout: 'admin',
		icon: <Icon as={MdPerson} width='20px' height='20px' color='inherit' />,
		component: Users,
		roles: ['master', 'admin'],
	},
	{
		name: 'Perfil',
		path: '/perfil',
		layout: 'admin',
		icon: <Icon as={MdPerson} width='20px' height='20px' color='inherit' />,
		component: Profile,
		roles: ['master', 'admin', 'photographer'],
	},
	{
		name: 'Configuração',
		path: '/configuracao',
		layout: 'admin',
		icon: <Icon as={BsImageAlt} width='20px' height='20px' color='inherit' />,
		component: Settings,
		roles: ['master', 'admin'],
	},
	{
		name: 'Times',
		path: '/times',
		layout: 'admin',
		icon: (
			<Icon as={BsMicrosoftTeams} width='20px' height='20px' color='inherit' />
		),
		component: Teams,
		roles: ['master'],
	},
]

export default routes
