export { default } from 'next-auth/middleware'
export const config = {
	matcher: [
		'/perfil',
		'/minhas-fotos',
		'/minhas-fotos/:path*',
		'/minhas-compras',
		'/pagamento/:path*',
		'/produtos-fisicos/:path*',
		'/carrinho',
	],
}
