type ActionProps =
	| {
			serviceName: string
			payload?: {
				data:
					| { message: string; errors: undefined }
					| {
							message: undefined
							errors: Array<{ rule: string; message: string; field: string }>
					  }
				status: number
			}
			error: undefined
	  }
	| {
			serviceName: string
			error?: { message: string }
			payload: undefined
	  }

export type { ActionProps }
