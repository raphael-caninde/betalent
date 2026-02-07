import React from 'react'
import ReactDOM from 'react-dom/client'
import { Provider } from 'react-redux'
import { BrowserRouter } from 'react-router-dom'
import '@/assets/css/global.css'

import { ChakraProvider } from '@chakra-ui/react'
import NiceModal from '@ebay/nice-modal-react'

import AppRoutes from './router'
import { store } from './store'
import theme from './theme/theme.js'

import('dayjs/locale/pt-br')

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
	<React.StrictMode>
		<Provider store={store}>
			<ChakraProvider theme={theme}>
				<NiceModal.Provider>
					<BrowserRouter>
						<AppRoutes />
					</BrowserRouter>
				</NiceModal.Provider>
			</ChakraProvider>
		</Provider>
	</React.StrictMode>
)
