import NextAuth from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import AuthService from '@/services/authService'

// import type { NextAuthOptions } from 'next-auth'
// import { authOptions } from '@/config/auth-config'

const handler = NextAuth({
	providers: [
		CredentialsProvider({
			name: 'Credentials',

			credentials: {
				email: {
					type: 'text',
					placeholder: 'jsmith',
				},
				password: {
					label: 'Password',
					type: 'password',
				},
			},
			async authorize(credentials) {
				const { email, password } = credentials as {
					email: string
					password: string
				}
				try {
					const user = await AuthService.login({ email, password })

					if (user) {
						const perfil = await AuthService.profile(user.response.token)

						return { ...perfil, ...user }
					} else {
						console.log('Credenciais inválidas. Verifique seu usuário e senha.')
						return null
					}
				} catch (error) {
					throw new Error('Email ou senha inválidos.')
				}
			},
		}),

		CredentialsProvider({
			id: 'token-credentials',
			name: 'token-credentials',
			credentials: {
				email: { label: 'Email', type: 'text' },
				token: { label: 'Código', type: 'text' },
			},
			async authorize(credentials) {
				const { email, token } = credentials as { email: string; token: string }

				const user = await AuthService.loginWithCode({ email, token })
				if (!user) return null

				const perfil = await AuthService.profile(user.response.token)

				if (user) {
					return { ...perfil, ...user }
				} else {
					console.log('Credenciais inválidas. Verifique seu usuário e senha.')
					return null
				}
			},
		}),
	],
	secret: process.env.NEXTAUTH_SECRET,
	callbacks: {
		// async jwt({ token }) {
		// 	return Promise.resolve(token)
		// },
		jwt: async ({ token, trigger, user }: any) => {
			if (trigger === 'update') {
				const perfil = await AuthService.profile(token.user.response.token)
				token = { ...token, ...perfil }
			}
			user && (token.user = user)
			return token
		},
		async session({ session, token, user }) {
			session.user = token
			return session
		},
	},

	pages: {
		signIn: '/entrar',
		error: '/entrar',
	},
})

export { handler as GET, handler as POST }
