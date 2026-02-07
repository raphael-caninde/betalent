type ShowRequest = WithIdParams

interface ConnectGateway extends WithIdParams {
	clientId?: string
	clientSecret?: string
	certificate?: File
	certificateKey?: File
	pixKey?: string
}

export type { ShowRequest, ConnectGateway }
