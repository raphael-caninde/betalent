// import CredentialsProvider from 'next-auth/providers/credentials'
// import NextAuth from 'next-auth'
// import type { NextAuthOptions } from 'next-auth'
// import { User } from 'next-auth'
// import axios from 'axios'
// import AuthService from '@/services/authService'

// export const authOptions: NextAuthOptions = {
// 	providers: [
// 		CredentialsProvider({
// 			name: 'Credentials',

// 			credentials: {
// 				email: {
// 					type: 'text',
// 					placeholder: 'jsmith',
// 				},
// 				password: {
// 					label: 'Password',
// 					type: 'password',
// 				},
// 			},
// 			async authorize(credentials, req) {
// 				const { email, password } = credentials as {
// 					email: string
// 					password: string
// 				}

// 				const user = await AuthService.login({ email, password })

// 				const bearer = { user }
// 				const perfil = await AuthService.profile(bearer.user.response.token)

// 				if (user) {
// 					return perfil
// 				} else {
// 					console.log('Credenciais inválidas. Verifique seu usuário e senha.')
// 					return null
// 				}
// 			},
// 		}),
// 	],

// 	callbacks: {
// 		async jwt({ token }) {
// 			return Promise.resolve(token)
// 		},
// 		async session({ session, token }) {
// 			session.user = token
// 			return session
// 		},
// 	},

// 	pages: {
// 		signIn: '/entrar',
// 	},
// }

// export default NextAuth(authOptions)
